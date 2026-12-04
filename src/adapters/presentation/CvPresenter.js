export class CvPresenter {
  constructor() {
    this.elements = {
      profileName: document.getElementById('profileName'),
      profileTagline: document.getElementById('profileTagline'),
      profileSummary: document.getElementById('profileSummary'),
      contactList: document.getElementById('contactList'),
      profileContact: document.getElementById('profileContact'),
      profileSkills: document.getElementById('profileSkills'),
      profileTabs: document.getElementById('profileTabs'),
      experienceList: document.getElementById('experienceList'),
      educationList: document.getElementById('educationList'),
      authOverlay: document.getElementById('authOverlay'),
      dataOverlay: document.getElementById('dataOverlay'),
      certificateOverlay: document.getElementById('certificateOverlay'),
      toast: document.getElementById('toast'),
      dataForm: document.getElementById('dataForm'),
      dataFormFields: document.getElementById('dataFormFields'),
      dataModalTitle: document.getElementById('dataModalTitle'),
      certificateTitle: document.getElementById('certificateTitle'),
      certificateContent: document.getElementById('certificateContent')
    };
  }

  escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  renderProfile(profile, activeProfile, profiles) {
    document.body.setAttribute('data-theme', activeProfile);
    if (/^#[0-9a-f]{6}$/i.test(profile.color || '')) {
      document.body.style.setProperty('--brass', profile.color);
      document.body.style.setProperty('--brass-light', profile.color);
      document.body.style.setProperty('--sage', profile.color);
      document.body.style.setProperty('--accent-soft', `${profile.color}26`);
    } else {
      document.body.style.removeProperty('--brass');
      document.body.style.removeProperty('--brass-light');
      document.body.style.removeProperty('--sage');
      document.body.style.removeProperty('--accent-soft');
    }

    this.elements.profileName.textContent = profile.name;
    this.elements.profileTagline.textContent = profile.tagline;
    this.elements.profileSummary.textContent = profile.summary;
    this.elements.contactList.innerHTML = profile.contact.map(item => `<li>${this.escapeHtml(item)}</li>`).join('');
    this.elements.profileContact.innerHTML = profile.profileContact.map(item => `
      <li><div><strong>${this.escapeHtml(item.label)}</strong><br>${this.escapeHtml(item.value)}</div></li>
    `).join('');
    this.elements.profileSkills.innerHTML = profile.skills.map(skill => `<span class="chip">${this.escapeHtml(skill)}</span>`).join('');
    this.elements.experienceList.innerHTML = profile.experience.map(job => `
      <article class="job">
        <div class="job-top">
          <div><h3>${job.title}</h3><p class="company">${job.company}</p></div>
          <span class="period">${job.period}</span>
        </div>
        <ul>${job.duties.map(duty => `<li>${duty}</li>`).join('')}</ul>
      </article>
    `).join('');
    this.elements.educationList.innerHTML = profile.education.map((item, index) => `
      <article class="edu-item">
        <div class="edu-top">
          <div><h3>${item.title}</h3><p class="school">${item.school}</p></div>
          <span class="period">${item.period}</span>
        </div>
        <div class="edu-actions">
          <button class="edu-cert-btn" type="button" data-certificate="${index}">Ver certificado</button>
        </div>
      </article>
    `).join('');

    this.elements.profileTabs.innerHTML = Object.entries(profiles).map(([profileId, item]) => `
      <button class="tab-btn${profileId === activeProfile ? ' active' : ''}" data-profile="${this.escapeHtml(profileId)}" type="button" aria-pressed="${profileId === activeProfile}">
        ${this.escapeHtml(item.label)}
      </button>
    `).join('');
  }

  showToast(message) {
    this.elements.toast = this.elements.toast || document.getElementById('toast');
    this.elements.toast.textContent = message;
    this.elements.toast.classList.add('show');
    window.setTimeout(() => this.elements.toast.classList.remove('show'), 2200);
  }

  openAuth() {
    this.elements.authOverlay.classList.add('open');
  }

  closeAuth() {
    this.elements.authOverlay.classList.remove('open');
    document.getElementById('authForm').reset();
  }

  closeData() {
    this.elements.dataOverlay.classList.remove('open');
    this.elements.dataForm.reset();
    this.elements.dataFormFields.innerHTML = '';
  }

  openDataModal({ title, section, item, fields }) {
    this.elements.dataModalTitle.textContent = title;
    this.elements.dataForm.dataset.section = section;
    this.elements.dataForm.dataset.itemIndex = item.index ?? 'new';
    this.elements.dataFormFields.innerHTML = fields.map(field => {
      const required = field.required ? ' required' : '';
      if (field.type === 'textarea') {
        return `<div class="field"><label>${field.label}</label><textarea name="${field.name}"${required}>${this.escapeHtml(field.value || '')}</textarea></div>`;
      }
      const accept = field.accept ? ` accept="${this.escapeHtml(field.accept)}"` : '';
      const value = field.type === 'file' ? '' : ` value="${this.escapeHtml(field.value || '')}"`;
      return `<div class="field"><label>${field.label}</label><input type="${field.type}" name="${field.name}"${value}${accept}${required}></div>`;
    }).join('');
    this.elements.dataOverlay.classList.add('open');
  }

  openCertificate(certificate, fallbackTitle, fallbackSchool) {
    this.elements.certificateTitle.textContent = certificate.title || 'Certificado';
    this.elements.certificateContent.innerHTML = `
      <div class="seal large">${this.escapeHtml((certificate.issuer || certificate.title || 'C').slice(0, 2).toUpperCase())}</div>
      <div class="edu-cert-details">
        <p><strong>${this.escapeHtml(certificate.title || fallbackTitle)}</strong></p>
        <p>${this.escapeHtml(certificate.issuer || fallbackSchool)}</p>
        <p>${new Date(certificate.date || '2026-01-01').toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
        <div class="edu-cert-desc"><p>${this.escapeHtml(certificate.description || 'Certificado emitido como parte de la formación académica.')}</p></div>
      </div>
      ${certificate.pdfDataUrl
        ? `<div class="certificate-pdf-wrap"><iframe class="certificate-pdf" title="Documento PDF del certificado" src="${this.escapeHtml(certificate.pdfDataUrl)}"></iframe></div>`
        : '<p class="certificate-no-file">No hay un PDF adjunto a este certificado.</p>'}
    `;
    this.elements.certificateOverlay.classList.add('open');
  }

  closeCertificate() {
    this.elements.certificateOverlay.classList.remove('open');
    this.elements.certificateContent.innerHTML = '';
  }
}
