import { InMemoryProfileRepository } from './infrastructure/InMemoryProfileRepository.js';
import { SimpleAuthenticator } from './infrastructure/SimpleAuthenticator.js';
import { CvApplicationService } from './application/CvApplicationService.js';
import { CvPresenter } from './adapters/presentation/CvPresenter.js';
import { CvController } from './adapters/presentation/CvController.js';
import { profileData } from './domain/profileData.js';

const repository = new InMemoryProfileRepository(profileData);
const authenticator = new SimpleAuthenticator();
const application = new CvApplicationService(repository, authenticator);
const presenter = new CvPresenter();
const controller = new CvController(application, presenter);

controller.start();
