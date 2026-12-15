// TẠM THỜI — file này sẽ được GHI ĐÈ khi chạy:
//
//   dart pub global activate flutterfire_cli
//   flutterfire configure --project=<firebase-project-id> --platforms=android,ios
//
// Khi chưa cấu hình, FirebaseSetup bắt lỗi dưới đây và app chạy tiếp, chỉ tắt Analytics/Crashlytics/FCM/Remote Config.
import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;

class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform =>
      throw UnsupportedError('Chưa cấu hình Firebase: chạy `flutterfire configure` (xem README).');
}
