export class CvController {
  constructor(application, presenter) {
    this.application = application;
    this.presenter = presenter;
  }

  start() {
    this.renderActiveProfile();
    this.bindNavigation();
    this.bindProfileCreation();
    this.bindProtectedActions();
    this.bindAuthentication();
    this.bindDataForm();
    this.bindCertificateActions();
  }

  bindNavigation() {
    document.getElementById('profileTabs').addEventListener('click', event => {
      const button = event.target.closest('[data-profile]');
      if (!button) return;

      this.application.switchProfile(button.dataset.profile);
      this.renderActiveProfile();
    });
  }

  bindProfileCreation() {
    document.getElementById('addProfileBtn').addEventListener('click', () => {
      const action = this.application.requestProtectedAction({ section: 'profile', mode: 'add' });
      action ? this.openProfileModal() : this.presenter.openAuth();
    });
  }

  bindProtectedActions() {
    document.querySelectorAll('[data-action]').forEach(button => {
      button.addEventListener('click', () => {
        const actionName = button.dataset.action;
        const action = actionName.includes('experience')
          ? { section: 'experience', mode: actionName.includes('edit') ? 'edit' : 'add' }
          : { section: 'education', mode: actionName.includes('edit') ? 'edit' : 'add' };

        const readyAction = this.application.requestProtectedAction(action);
        readyAction ? this.openActionModal(readyAction) : this.presenter.openAuth();
      });
    });
  }

  bindAuthentication() {
    document.getElementById('authForm').addEventListener('submit', event => {
      event.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();

      if (!this.application.authenticate(username, password)) {
        this.presenter.showToast('Usuario o contraseña incorrectos');
        return;
      }

      this.presenter.closeAuth();
      this.presenter.showToast('Acceso autorizado');
      const pendingAction = this.application.consumePendingAction();
      if (pendingAction) this.openActionModal(pendingAction);
    });

    document.getElementById('closeAuthBtn').addEventListener('click', () => this.presenter.closeAuth());
  }

  openActionModal(action) {
    if (action.section === 'profile') {
      this.openProfileModal();
      return;
    }

    const item = this.application.getEditItem(action.section, action.mode);

    if (action.section === 'experience') {
      this.presenter.openDataModal({
        title: action.mode === 'edit' ? 'Editar experiencia' : 'Agregar experiencia',
        section: 'experience',
        item,
        fields: [
          { name: 'title', label: 'Cargo / puesto', type: 'text', value: item.title },
          { name: 'company', label: 'Empresa', type: 'text', value: item.company },
          { name: 'period', label: 'Período', type: 'text', value: item.period },
          { name: 'duties', label: 'Logros / responsabilidades', type: 'textarea', value: (item.duties || []).join('\n') }
        ]
      });
      return;
    }

    this.presenter.openDataModal({
      title: action.mode === 'edit' ? 'Editar educación' : 'Agregar educación',
      section: 'education',
      item,
      fields: [
        { name: 'title', label: 'Título del estudio', type: 'text', value: item.title },
        { name: 'school', label: 'Institución', type: 'text', value: item.school },
        { name: 'period', label: 'Período', type: 'text', value: item.period },
        { name: 'certificateTitle', label: 'Título del certificado', type: 'text', value: item.certificate?.title },
        { name: 'certificateIssuer', label: 'Entidad emisora', type: 'text', value: item.certificate?.issuer },
        { name: 'certificateDate', label: 'Fecha', type: 'date', value: item.certificate?.date },
        { name: 'certificateDescription', label: 'Descripción del certificado', type: 'textarea', value: item.certificate?.description },
        { name: 'certificatePdf', label: 'Certificado en PDF', type: 'file', accept: 'application/pdf,.pdf' }
      ]
    });
  }

  openProfileModal() {
    this.presenter.openDataModal({
      title: 'Agregar perfil',
      section: 'profile',
      item: {},
      fields: [
        { name: 'label', label: 'Nombre del perfil', type: 'text', value: '', required: true },
        { name: 'name', label: 'Nombre que aparece en la hoja de vida', type: 'text', value: '', required: true },
        { name: 'color', label: 'Color del perfil', type: 'color', value: '#b8863b', required: true },
        { name: 'tagline', label: 'Descripción breve', type: 'textarea', value: '' },
        { name: 'summary', label: 'Perfil profesional', type: 'textarea', value: '' },
        { name: 'contacts', label: 'Contacto (una línea por dato, formato Etiqueta: valor)', type: 'textarea', value: '' },
        { name: 'skills', label: 'Habilidades (separadas por coma)', type: 'textarea', value: '' }
      ]
    });
  }

  bindDataForm() {
    const form = document.getElementById('dataForm');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const formData = new FormData(form);
      const index = form.dataset.itemIndex;
      const section = form.dataset.section;
      let certificatePdfUrl;

      if (section === 'profile') {
        const contacts = formData.get('contacts').toString().split('\n')
          .map(line => line.trim())
          .filter(Boolean)
          .map(line => {
            const separator = line.indexOf(':');
            return separator < 0
              ? { label: 'Contacto', value: line }
              : { label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() };
          });
        const profile = {
          label: formData.get('label').toString().trim(),
          name: formData.get('name').toString().trim(),
          color: formData.get('color').toString(),
          tagline: formData.get('tagline').toString().trim(),
          summary: formData.get('summary').toString().trim(),
          contact: contacts.map(item => item.value),
          profileContact: contacts,
          skills: formData.get('skills').toString().split(',').map(skill => skill.trim()).filter(Boolean),
          experience: [],
          education: []
        };
        this.application.createProfile(profile);
      } else if (section === 'experience') {
        this.application.saveExperience({
          title: formData.get('title').toString().trim(),
          company: formData.get('company').toString().trim(),
          period: formData.get('period').toString().trim(),
          duties: formData.get('duties').toString().split('\n').map(line => line.trim()).filter(Boolean)
        }, index);
      } else {
        const selectedPdf = form.querySelector('input[name="certificatePdf"]').files[0];
        if (selectedPdf) {
          const formButtons = Array.from(form.querySelectorAll('button'));
          formButtons.forEach(button => { button.disabled = true; });
          try {
            certificatePdfUrl = await this.readCertificatePdf(selectedPdf);
          } catch (error) {
            this.presenter.showToast(error.message);
            return;
          } finally {
            formButtons.forEach(button => { button.disabled = false; });
          }
        } else if (index !== 'new') {
          certificatePdfUrl = this.application.getActiveProfile()
            .education[Number(index)]?.certificate?.pdfDataUrl;
        }

        this.application.saveEducation({
          title: formData.get('title').toString().trim(),
          school: formData.get('school').toString().trim(),
          period: formData.get('period').toString().trim(),
          certificate: {
            title: formData.get('certificateTitle').toString().trim(),
            issuer: formData.get('certificateIssuer').toString().trim(),
            date: formData.get('certificateDate').toString().trim(),
            description: formData.get('certificateDescription').toString().trim(),
            pdfDataUrl: certificatePdfUrl
          }
        }, index);
      }

      this.presenter.closeData();
      this.renderActiveProfile();
      this.presenter.showToast(section === 'profile' ? 'Perfil agregado' : 'Información guardada');
    });

    document.getElementById('cancelDataBtn').addEventListener('click', () => this.presenter.closeData());
  }

  readCertificatePdf(file) {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return Promise.reject(new Error('Selecciona un archivo PDF.'));
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        if (typeof reader.result !== 'string') {
          reject(new Error('No se pudo leer el certificado PDF.'));
          return;
        }

        const base64 = reader.result.split(',')[1];
        if (!base64) {
          reject(new Error('No se pudo leer el certificado PDF.'));
          return;
        }

        resolve(`data:application/pdf;base64,${base64}`);
      });
      reader.addEventListener('error', () => reject(new Error('No se pudo leer el certificado PDF.')));
      reader.readAsDataURL(file);
    });
  }

  renderActiveProfile() {
    this.presenter.renderProfile(
      this.application.getActiveProfile(),
      this.application.activeProfile,
      this.application.getProfiles()
    );
  }

  bindCertificateActions() {
    document.getElementById('educationList').addEventListener('click', event => {
      const button = event.target.closest('[data-certificate]');
      if (!button) return;

      const index = Number(button.dataset.certificate);
      const education = this.application.getActiveProfile().education[index];
      const certificate = education?.certificate;
      if (certificate) {
        this.presenter.openCertificate(certificate, education.title, education.school);
      }
    });

    document.getElementById('closeCertificateBtn').addEventListener('click', () => this.presenter.closeCertificate());
  }
}
