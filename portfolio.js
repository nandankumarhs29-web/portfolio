import { db } from "./firebase.js";
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// Fetch portfolio data in real-time
export function loadPortfolioData(callback) {
  const portfolioRef = ref(db, "portfolioData");
  
  onValue(portfolioRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      console.log("No portfolio data found");
      callback(null);
    }
  }, (error) => {
    console.error("Error loading data:", error);
  });
}

// Display profile section
export function displayProfile(data) {
  if (!data?.profile) return;
  
  const profile = data.profile;
  const profileSection = document.getElementById("profile-section");
  
  if (profileSection) {
    profileSection.innerHTML = `
      <div class="profile-container">
        ${profile.imageUrl ? `<img src="${profile.imageUrl}" alt="${profile.name}" class="profile-image">` : ''}
        <h1>${profile.name || 'Your Name'}</h1>
        <p class="profile-title">${profile.title || 'Your Title'}</p>
        ${profile.resumeUrl ? `<a href="${profile.resumeUrl}" class="btn-primary" target="_blank">Download Resume</a>` : ''}
      </div>
    `;
  }
}

// Display about section
export function displayAbout(data) {
  if (!data?.about) return;
  
  const aboutSection = document.getElementById("about-section");
  if (aboutSection) {
    aboutSection.innerHTML = `
      <h2>About Me</h2>
      <p>${data.about.description || 'No about information available'}</p>
    `;
  }
}

// Display skills
export function displaySkills(data) {
  if (!data?.skills) return;
  
  const skillsSection = document.getElementById("skills-section");
  if (skillsSection) {
    let skillsHTML = '<h2>Skills</h2><div class="skills-container">';
    
    Object.values(data.skills).forEach(skill => {
      skillsHTML += `
        <div class="skill-card">
          <h3>${skill.name}</h3>
          <div class="skill-bar">
            <div class="skill-level" style="width: ${skill.level}%"></div>
          </div>
          <span>${skill.level}%</span>
        </div>
      `;
    });
    
    skillsHTML += '</div>';
    skillsSection.innerHTML = skillsHTML;
  }
}

// Display projects
export function displayProjects(data) {
  if (!data?.projects) return;
  
  const projectsSection = document.getElementById("projects-section");
  if (projectsSection) {
    let projectsHTML = '<h2>Projects</h2><div class="projects-container">';
    
    Object.values(data.projects).forEach(project => {
      projectsHTML += `
        <div class="project-card">
          ${project.imageUrl ? `<img src="${project.imageUrl}" alt="${project.title}" class="project-image">` : ''}
          <h3>${project.title}</h3>
          <p>${project.description}</p>
          <div class="tech-stack">
            ${project.techStack ? project.techStack.split(',').map(tech => `<span class="tech-tag">${tech.trim()}</span>`).join('') : ''}
          </div>
          <div class="project-links">
            ${project.githubLink ? `<a href="${project.githubLink}" target="_blank" class="btn-small">GitHub</a>` : ''}
            ${project.liveLink ? `<a href="${project.liveLink}" target="_blank" class="btn-small">Live Demo</a>` : ''}
          </div>
        </div>
      `;
    });
    
    projectsHTML += '</div>';
    projectsSection.innerHTML = projectsHTML;
  }
}

// Display certificates
export function displayCertificates(data) {
  if (!data?.certificates) return;
  
  const certificatesSection = document.getElementById("certificates-section");
  if (certificatesSection) {
    let certificatesHTML = '<h2>Certificates</h2><div class="certificates-container">';
    
    Object.values(data.certificates).forEach(cert => {
      certificatesHTML += `
        <div class="certificate-card">
          <h3>${cert.title}</h3>
          <p><strong>${cert.organization}</strong></p>
          <p class="date">${cert.date}</p>
          ${cert.certificateLink ? `<a href="${cert.certificateLink}" target="_blank" class="btn-small">View Certificate</a>` : ''}
        </div>
      `;
    });
    
    certificatesHTML += '</div>';
    certificatesSection.innerHTML = certificatesHTML;
  }
}

// Display education
export function displayEducation(data) {
  if (!data?.education) return;
  
  const educationSection = document.getElementById("education-section");
  if (educationSection) {
    let educationHTML = '<h2>Education</h2><div class="education-container">';
    
    Object.values(data.education).forEach(edu => {
      educationHTML += `
        <div class="education-card">
          <h3>${edu.degree}</h3>
          <p><strong>${edu.college}</strong></p>
          <p class="year">${edu.year}</p>
          <p>${edu.description}</p>
        </div>
      `;
    });
    
    educationHTML += '</div>';
    educationSection.innerHTML = educationHTML;
  }
}

// Display contact section
export function displayContact(data) {
  if (!data?.contact) return;
  
  const contactSection = document.getElementById("contact-section");
  if (contactSection) {
    const contact = data.contact;
    let contactHTML = '<h2>Contact</h2><div class="contact-info">';
    
    if (contact.email) contactHTML += `<p><strong>Email:</strong> <a href="mailto:${contact.email}">${contact.email}</a></p>`;
    if (contact.phone) contactHTML += `<p><strong>Phone:</strong> <a href="tel:${contact.phone}">${contact.phone}</a></p>`;
    if (contact.location) contactHTML += `<p><strong>Location:</strong> ${contact.location}</p>`;
    
    // Social Links
    if (data.socialLinks) {
      contactHTML += '<div class="social-links">';
      if (data.socialLinks.github) {
        contactHTML += `<a href="${data.socialLinks.github}" target="_blank" class="social-link">GitHub</a>`;
      }
      if (data.socialLinks.linkedin) {
        contactHTML += `<a href="${data.socialLinks.linkedin}" target="_blank" class="social-link">LinkedIn</a>`;
      }
      if (data.socialLinks.instagram) {
        contactHTML += `<a href="${data.socialLinks.instagram}" target="_blank" class="social-link">Instagram</a>`;
      }
      contactHTML += '</div>';
    }
    
    contactHTML += '</div>';
    contactSection.innerHTML = contactHTML;
  }
}
