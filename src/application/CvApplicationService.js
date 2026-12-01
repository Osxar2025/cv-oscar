export class CvApplicationService {
  constructor(profileRepository, authenticator) {
    this.profileRepository = profileRepository;
    this.authenticator = authenticator;
    this.activeProfile = 'ingenieria';
    this.loggedIn = false;
    this.pendingAction = null;
  }

  getActiveProfile() {
    return this.profileRepository.getProfile(this.activeProfile);
  }

  switchProfile(profileId) {
    this.activeProfile = profileId;
  }

  authenticate(username, password) {
    this.loggedIn = this.authenticator.authenticate(username, password);
    return this.loggedIn;
  }

  requestProtectedAction(action) {
    if (this.loggedIn) {
      return action;
    }

    this.pendingAction = action;
    return null;
  }

  consumePendingAction() {
    const action = this.pendingAction;
    this.pendingAction = null;
    return action;
  }

  getEditItem(section, mode) {
    const profile = this.getActiveProfile();

    if (section === 'experience') {
      return mode === 'edit'
        ? { ...profile.experience[0], index: 0 }
        : { title: '', company: '', period: '', duties: [''], index: 'new' };
    }

    return mode === 'edit'
      ? { ...profile.education[0], index: 0 }
      : { title: '', school: '', period: '', certificate: { title: '', issuer: '', date: '', description: '' }, index: 'new' };
  }

  saveExperience(item, index) {
    this.profileRepository.saveExperience(this.activeProfile, item, index);
  }

  saveEducation(item, index) {
    this.profileRepository.saveEducation(this.activeProfile, item, index);
  }

  getCertificate(index) {
    return this.getActiveProfile().education[index]?.certificate;
  }
}
