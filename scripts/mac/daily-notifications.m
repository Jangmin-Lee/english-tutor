// Node-API keeps this small macOS bridge independent of Electron's V8 ABI.
#define NAPI_VERSION 8
#import <node_api.h>
#import <Foundation/Foundation.h>
#import <UserNotifications/UserNotifications.h>

static NSString *noticePrefix;
static napi_threadsafe_function onOpen;

static NSString *StringArgument(napi_env env, napi_value value) {
    size_t length = 0;
    if (napi_get_value_string_utf8(env, value, NULL, 0, &length) != napi_ok || length > 1024) return nil;
    char buffer[1025];
    if (napi_get_value_string_utf8(env, value, buffer, sizeof(buffer), &length) != napi_ok) return nil;
    return [[NSString alloc] initWithBytes:buffer length:length encoding:NSUTF8StringEncoding];
}

static void InvokeJS(napi_env env, napi_value function, void *context, void *data) {
    NSString *message = CFBridgingRelease(data);
    if (!env || !function) return;
    napi_value receiver, argument;
    napi_get_undefined(env, &receiver);
    napi_create_string_utf8(env, message.UTF8String, NAPI_AUTO_LENGTH, &argument);
    napi_call_function(env, receiver, function, 1, &argument, NULL);
}

static napi_threadsafe_function Callback(napi_env env, napi_value function) {
    napi_value name;
    napi_threadsafe_function callback = NULL;
    napi_create_string_utf8(env, "Cadence notifications", NAPI_AUTO_LENGTH, &name);
    napi_create_threadsafe_function(env, function, NULL, name, 0, 1, NULL, NULL, NULL, InvokeJS, &callback);
    return callback;
}

static void Dispatch(napi_threadsafe_function callback, NSString *message) {
    void *data = (void *)CFBridgingRetain(message);
    if (napi_call_threadsafe_function(callback, data, napi_tsfn_nonblocking) != napi_ok) {
        (void)CFBridgingRelease(data);
    }
}

@interface CadenceNotificationDelegate : NSObject<UNUserNotificationCenterDelegate>
@end

@implementation CadenceNotificationDelegate
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
       willPresentNotification:(UNNotification *)notification
         withCompletionHandler:(void (^)(UNNotificationPresentationOptions))complete {
    complete(UNNotificationPresentationOptionBanner | UNNotificationPresentationOptionList | UNNotificationPresentationOptionSound);
}
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
didReceiveNotificationResponse:(UNNotificationResponse *)response withCompletionHandler:(void (^)(void))complete {
    NSString *identifier = response.notification.request.identifier;
    if ([identifier hasPrefix:noticePrefix] && [response.actionIdentifier isEqual:UNNotificationDefaultActionIdentifier]) {
        Dispatch(onOpen, identifier);
    }
    complete();
}
@end

static CadenceNotificationDelegate *notificationDelegate;

static napi_value Initialize(napi_env env, napi_callback_info info) {
    size_t count = 2;
    napi_value args[2];
    napi_get_cb_info(env, info, &count, args, NULL, NULL);
    if (count != 2 || !(noticePrefix = StringArgument(env, args[0])) || !(onOpen = Callback(env, args[1]))) {
        napi_throw_type_error(env, NULL, "Invalid notification initialization");
        return NULL;
    }
    napi_unref_threadsafe_function(env, onOpen);
    notificationDelegate = [CadenceNotificationDelegate new];
    UNUserNotificationCenter.currentNotificationCenter.delegate = notificationDelegate;
    return NULL;
}

// hour -1 posts immediately, -2 cancels the stable daily request; 0…23 repeats daily.
static napi_value Submit(napi_env env, napi_callback_info info) {
    size_t count = 7;
    napi_value args[7];
    napi_get_cb_info(env, info, &count, args, NULL, NULL);
    if (count != 7 || !noticePrefix) {
        napi_throw_type_error(env, NULL, "Missing notification arguments");
        return NULL;
    }
    NSString *key = StringArgument(env, args[0]), *title = StringArgument(env, args[1]), *body = StringArgument(env, args[2]);
    int32_t hour = 0, minute = 0;
    bool interactive = false;
    if (!key || !title || !body || napi_get_value_int32(env, args[3], &hour) != napi_ok ||
        napi_get_value_int32(env, args[4], &minute) != napi_ok || hour < -2 || hour > 23 || minute < 0 || minute > 59 ||
        napi_get_value_bool(env, args[5], &interactive) != napi_ok) {
        napi_throw_type_error(env, NULL, "Invalid notification arguments");
        return NULL;
    }

    napi_threadsafe_function callback = Callback(env, args[6]);
    if (!callback) { napi_throw_type_error(env, NULL, "Missing notification callback"); return NULL; }
    void (^finish)(NSString *) = ^(NSString *message) {
        Dispatch(callback, message);
        napi_release_threadsafe_function(callback, napi_tsfn_release);
    };
    NSString *identifier = [noticePrefix stringByAppendingString:key];
    UNUserNotificationCenter *center = UNUserNotificationCenter.currentNotificationCenter;
    if (hour == -2) {
        [center removePendingNotificationRequestsWithIdentifiers:@[identifier]];
        finish(@"");
        return NULL;
    }

    UNMutableNotificationContent *content = [UNMutableNotificationContent new];
    content.title = title;
    content.body = body;
    content.sound = UNNotificationSound.defaultSound;
    UNCalendarNotificationTrigger *trigger = nil;
    if (hour >= 0) {
        NSDateComponents *components = [NSDateComponents new];
        components.hour = hour;
        components.minute = minute;
        trigger = [UNCalendarNotificationTrigger triggerWithDateMatchingComponents:components repeats:YES];
    }
    UNNotificationRequest *request = [UNNotificationRequest requestWithIdentifier:identifier content:content trigger:trigger];
    void (^schedule)(void) = ^{
        [center addNotificationRequest:request withCompletionHandler:^(NSError *error) {
            finish(error ? @"failed" : @"");
        }];
    };
    if (interactive) {
        [center requestAuthorizationWithOptions:UNAuthorizationOptionAlert | UNAuthorizationOptionSound
                             completionHandler:^(BOOL granted, NSError *error) {
            if (granted) schedule(); else finish(error ? @"failed" : @"denied");
        }];
    } else {
        [center getNotificationSettingsWithCompletionHandler:^(UNNotificationSettings *settings) {
            if (settings.authorizationStatus == UNAuthorizationStatusAuthorized ||
                settings.authorizationStatus == UNAuthorizationStatusProvisional) schedule();
            else finish(@"denied");
        }];
    }
    return NULL;
}

NAPI_MODULE_INIT() {
    napi_property_descriptor properties[] = {
        {"initialize", NULL, Initialize, NULL, NULL, NULL, napi_default, NULL},
        {"submit", NULL, Submit, NULL, NULL, NULL, napi_default, NULL},
    };
    napi_define_properties(env, exports, 2, properties);
    return exports;
}
