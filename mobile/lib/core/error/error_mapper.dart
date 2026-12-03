import 'package:dio/dio.dart';

/// Converts low-level errors (mainly [DioException]) into short, user-friendly
/// messages so raw exception text never reaches the UI.
class ErrorMapper {
  static String message(Object error) {
    if (error is DioException) return _fromDio(error);
    return _clean(error.toString());
  }

  static String _fromDio(DioException err) {
    switch (err.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Request timed out. Please try again.';
      case DioExceptionType.connectionError:
        return 'Unable to connect. Please check your internet connection.';
      case DioExceptionType.cancel:
        return 'Request cancelled.';
      case DioExceptionType.badCertificate:
        return 'Unable to connect securely to the server.';
      case DioExceptionType.badResponse:
        return _fromResponse(err);
      case DioExceptionType.unknown:
        if (err.response == null) {
          return 'Unable to connect. Please check your internet connection.';
        }
        return _fromResponse(err);
      // dio grows DioExceptionType in minor releases: 5.9.2 declares eight
      // members, 5.11.1 declares nine (it adds transformTimeout). Because
      // mobile/pubspec.lock is gitignored and the constraint is ^5.6.0, two
      // machines on this same commit resolve different versions of the enum,
      // so naming every member exactly compiles on one and fails on the other
      // — which is how this method broke the build twice, once each way.
      //
      // A default ends that. Any member this switch does not name falls back
      // to the generic line, which is the right outcome for a mapper whose
      // only job is to pick user-facing text. Commit pubspec.lock and this
      // can go back to being exhaustive.
      default:
        return 'Something went wrong. Please try again.';
    }
  }

  /// Pull the backend's own message out of the response body when present,
  /// otherwise fall back to a status-code-based message.
  static String _fromResponse(DioException err) {
    final status = err.response?.statusCode;
    final data = err.response?.data;

    final serverMsg = _extractMessage(data);
    if (serverMsg != null && serverMsg.isNotEmpty) return serverMsg;

    switch (status) {
      case 400:
        return 'Invalid request. Please check your details.';
      case 401:
        return 'Invalid credentials.';
      case 403:
        return 'You don\'t have permission to do that.';
      case 404:
        return 'Not found.';
      case 409:
        return 'This number or email is already registered.';
      case 422:
        return 'Invalid request. Please check your details.';
      case 429:
        return 'Too many attempts. Please wait and try again.';
      default:
        if (status != null && status >= 500) {
          return 'Server error. Please try again later.';
        }
        return 'Something went wrong. Please try again.';
    }
  }

  /// Backend shapes: `{ message: "..." }`, `{ message: ["a", "b"] }`
  /// (NestJS validation), or a plain string body.
  static String? _extractMessage(dynamic data) {
    if (data == null) return null;
    if (data is String) return data.isEmpty ? null : data;
    if (data is Map) {
      final msg = data['message'] ?? data['error'];
      if (msg is String) return msg;
      if (msg is List && msg.isNotEmpty) return msg.first.toString();
    }
    return null;
  }

  /// The backend's machine-readable error code, when it sent one.
  ///
  /// NestJS strips extra fields off an exception body, so the server tucks the
  /// code inside `errors` (see RequirementsService.assertVerifiedPoster):
  /// `{ message, errors: { code: 'VERIFICATION_REQUIRED', ... } }`. Callers use
  /// it to act on a specific refusal — e.g. send the member to the KYC screen —
  /// instead of only showing the text.
  static String? code(Object error) {
    if (error is! DioException) return null;
    final data = error.response?.data;
    if (data is! Map) return null;
    final errors = data['errors'];
    if (errors is Map) {
      final c = errors['code'];
      if (c is String && c.isNotEmpty) return c;
    }
    final c = data['code'];
    return (c is String && c.isNotEmpty) ? c : null;
  }

  /// A number the backend tucked inside `errors`, when it sent one.
  ///
  /// Same channel as [code] — NestJS strips extra top-level fields, so numbers
  /// the UI needs to act on (the wallet shortfall on a refused accept, say)
  /// ride in `errors` beside the code. Reading the number is the point: the
  /// amount is also in the sentence, but parsing prose breaks the first time
  /// the wording changes.
  static int? number(Object error, String key) {
    if (error is! DioException) return null;
    final data = error.response?.data;
    if (data is! Map) return null;
    final errors = data['errors'];
    if (errors is! Map) return null;
    final v = errors[key];
    if (v is num) return v.toInt();
    if (v is String) return int.tryParse(v.trim());
    return null;
  }

  static String _clean(String raw) => raw.replaceAll('Exception: ', '').trim();
}
