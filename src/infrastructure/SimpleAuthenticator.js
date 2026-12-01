import { Authenticator } from '../application/ports/Authenticator.js';

export class SimpleAuthenticator extends Authenticator {
  authenticate(username, password) {
    return username === 'admin' && password === 'cv2026';
  }
}
