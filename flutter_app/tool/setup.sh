#!/usr/bin/env bash
# Tạo thư mục android/ + ios/ và cấu hình sẵn AdMob, Firebase, quyền truy cập.
# Chạy một lần sau khi clone (cần Flutter SDK ≥ 3.22):
#
#   cd flutter_app
#   ADMOB_APP_ID_ANDROID=ca-app-pub-xxx~yyy ADMOB_APP_ID_IOS=ca-app-pub-xxx~zzz ./tool/setup.sh
#
# Không truyền App ID thì dùng App ID THỬ NGHIỆM của Google (chỉ hiện quảng cáo test).
set -euo pipefail
cd "$(dirname "$0")/.."

ORG="${ORG:-com.tuvimini}"
ANDROID_APP_ID="${ADMOB_APP_ID_ANDROID:-ca-app-pub-3940256099942544~3347511713}"
IOS_APP_ID="${ADMOB_APP_ID_IOS:-ca-app-pub-3940256099942544~1458002511}"

command -v flutter >/dev/null || { echo "Chưa cài Flutter SDK: https://docs.flutter.dev/get-started/install"; exit 1; }

# 1) Sinh phần nền tảng (không ghi đè file đã có như lib/, pubspec.yaml).
if [ ! -d android ] || [ ! -d ios ]; then
  flutter create --org "$ORG" --project-name tuvi_app --platforms=android,ios .
  rm -f test/widget_test.dart   # test mẫu tham chiếu MyApp không tồn tại
fi
flutter pub get

# 2) Android: quyền, App ID AdMob, minSdk 23 (Firebase).
python3 - "$ANDROID_APP_ID" <<'PY'
import re, sys, pathlib
app_id = sys.argv[1]
m = pathlib.Path('android/app/src/main/AndroidManifest.xml')
s = m.read_text()
for perm in ('android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'com.google.android.gms.permission.AD_ID'):
    if perm not in s:
        s = s.replace('<application', f'<uses-permission android:name="{perm}"/>\n    <application', 1)
if 'com.google.android.gms.ads.APPLICATION_ID' not in s:
    s = s.replace('</application>', f'''    <!-- AdMob App ID (thay bằng ID thật khi phát hành) -->
        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="{app_id}"/>
        <meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="daily"/>
    </application>''', 1)
else:
    s = re.sub(r'(com\.google\.android\.gms\.ads\.APPLICATION_ID" android:value=")[^"]*', r'\g<1>' + app_id, s)
m.write_text(s)

for name in ('android/app/build.gradle.kts', 'android/app/build.gradle'):
    g = pathlib.Path(name)
    if g.exists():
        t = g.read_text()
        t = re.sub(r'minSdk(Version)?\s*=?\s*flutter\.minSdkVersion', lambda mm: ('minSdk = 23' if name.endswith('.kts') else 'minSdkVersion 23'), t)
        g.write_text(t)
print('Android: đã cấu hình AdMob + quyền.')
PY

# 3) iOS: App ID AdMob, SKAdNetwork của Google, mô tả quyền, iOS 15+ (Firebase SDK 12).
PLIST=ios/Runner/Info.plist
PB=/usr/libexec/PlistBuddy
if [ -x "$PB" ]; then
  set_plist() { $PB -c "Set :$1 $3" "$PLIST" 2>/dev/null || $PB -c "Add :$1 $2 $3" "$PLIST"; }
  set_plist GADApplicationIdentifier string "$IOS_APP_ID"
  set_plist NSUserTrackingUsageDescription string "Cho phép để hiển thị quảng cáo phù hợp hơn với bạn."
  set_plist NSCameraUsageDescription string "Chụp ảnh bàn tay, khuôn mặt hoặc chữ ký để AI luận giải."
  set_plist NSPhotoLibraryUsageDescription string "Chọn ảnh bàn tay, khuôn mặt hoặc chữ ký để AI luận giải."
  $PB -c "Delete :SKAdNetworkItems" "$PLIST" 2>/dev/null || true
  $PB -c "Add :SKAdNetworkItems array" "$PLIST"
  $PB -c "Add :SKAdNetworkItems:0 dict" "$PLIST"
  $PB -c "Add :SKAdNetworkItems:0:SKAdNetworkIdentifier string cstr6suwn9.skadnetwork" "$PLIST"
  echo "iOS: đã cấu hình AdMob + quyền."
fi
if [ -f ios/Podfile ]; then
  sed -i '' -E "s/^#? ?platform :ios, .*/platform :ios, '15.0'/" ios/Podfile
fi

cat <<'TXT'

Xong phần nền tảng. Bước tiếp theo — kết nối Firebase (cần đăng nhập Firebase):

  dart pub global activate flutterfire_cli
  flutterfire configure --project=<firebase-project-id> --platforms=android,ios

Lệnh này ghi đè lib/firebase_options.dart, thêm google-services.json / GoogleService-Info.plist
và plugin Gradle (google-services, crashlytics). Bật Firebase AI Logic (Gemini Developer API) và App Check
trong Firebase Console, rồi:

  flutter run
TXT
