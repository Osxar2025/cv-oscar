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

  getProfiles() {
    return this.profileRepository.getProfiles();
  }

  switchProfile(profileId) {
    if (!this.profileRepository.getProfile(profileId)) {
      throw new Error(`Profile "${profileId}" does not exist`);
    }

    this.activeProfile = profileId;
  }

  createProfile(profile) {
    if (!/^#[0-9a-f]{6}$/i.test(profile.color)) {
      throw new Error('Profile color must be a six-digit hexadecimal color');
    }

    const baseId = profile.label
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'perfil';

    let profileId = baseId;
    let suffix = 2;
    while (this.profileRepository.getProfile(profileId)) {
      profileId = `${baseId}-${suffix}`;
      suffix += 1;
    }

    this.profileRepository.addProfile(profileId, profile);
    this.activeProfile = profileId;
    return profileId;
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
