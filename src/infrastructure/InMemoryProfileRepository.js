import { ProfileRepository } from '../application/ports/ProfileRepository.js';
import { profileData } from '../domain/profileData.js';

export class InMemoryProfileRepository extends ProfileRepository {
  constructor(initialProfiles) {
    super();
    this.profiles = structuredClone(initialProfiles);
  }

  getProfiles() {
    return this.profiles;
  }

  getProfile(profileId) {
    return this.profiles[profileId];
  }

  addProfile(profileId, profile) {
    if (this.profiles[profileId]) {
      throw new Error(`Profile "${profileId}" already exists`);
    }

    this.profiles[profileId] = profile;
  }

  saveExperience(profileId, item, index) {
    const experience = this.profiles[profileId].experience;
    index === 'new' ? experience.push(item) : experience[Number(index)] = item;
  }

  saveEducation(profileId, item, index) {
    const education = this.profiles[profileId].education;
    index === 'new' ? education.push(item) : education[Number(index)] = item;
  }
}
