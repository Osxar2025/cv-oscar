export class CvController {
  constructor(application, presenter) {
    this.application = application;
    this.presenter = presenter;
  }

  start() {
    this.presenter.renderProfile(this.application.getActiveProfile(), this.application.activeProfile);
    this.bindNavigation();
    this.bindProtectedActions();
    this.bindAuthentication();
    this.bindDataForm();
    this.bindCertificateActions();
  }

  bindNavigation() {
    document.querySelectorAll('.tab-btn').forEach(button => {
      button.addEventListener('click', () => {
        this.application.switchProfile(button.dataset.profile);
        this.presenter.renderProfile(this.application.getActiveProfile(), this.application.activeProfile);
      });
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
        { name: 'certificateDescription', label: 'Descripción del certificado', type: 'textarea', value: item.certificate?.description }
      ]
    });
  }

  bindDataForm() {
    const form = document.getElementById('dataForm');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(form);
      const index = form.dataset.itemIndex;
      const section = form.dataset.section;

      if (section === 'experience') {
        this.application.saveExperience({
          title: formData.get('title').toString().trim(),
          company: formData.get('company').toString().trim(),
          period: formData.get('period').toString().trim(),
          duties: formData.get('duties').toString().split('\n').map(line => line.trim()).filter(Boolean)
        }, index);
      } else {
        this.application.saveEducation({
          title: formData.get('title').toString().trim(),
          school: formData.get('school').toString().trim(),
          period: formData.get('period').toString().trim(),
          certificate: {
            title: formData.get('certificateTitle').toString().trim(),
            issuer: formData.get('certificateIssuer').toString().trim(),
            date: formData.get('certificateDate').toString().trim(),
            description: formData.get('certificateDescription').toString().trim()
          }
        }, index);
      }

      this.presenter.closeData();
      this.presenter.renderProfile(this.application.getActiveProfile(), this.application.activeProfile);
      this.presenter.showToast('Información guardada');
    });

    document.getElementById('cancelDataBtn').addEventListener('click', () => this.presenter.closeData());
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
