import { db, auth } from "./firebase.js";
import { ref, set, get, onValue, update, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { logout, onAuthChange } from "./auth.js";

let currentUser = null;
let portfolioData = {};

// Check authentication on page load
onAuthChange((user) => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    currentUser = user;
    loadAdminData();
  }
});

// Load existing portfolio data
function loadAdminData() {
  const portfolioRef = ref(db, "portfolioData");
  
  onValue(portfolioRef, (snapshot) => {
    if (snapshot.exists()) {
      portfolioData = snapshot.val();
      populateAdminForms();
    } else {
      initializeEmptyData();
    }
  });
}

// Initialize empty portfolio structure
async function initializeEmptyData() {
  const emptyData = {
    profile: {
      name: "Your Name",
      title: "Your Title",
      bio: "Your bio",
      imageUrl: "",
      resumeUrl: ""
    },
    about: {
      description: "Your about description"
    },
    skills: {},
    projects: {},
    certificates: {},
    education: {},
    contact: {
      email: "",
      phone: "",
      location: ""
    },
    socialLinks: {
      github: "",
      linkedin: "",
      instagram: ""
    }
  };
  
  await set(ref(db, "portfolioData"), emptyData);
  portfolioData = emptyData;
  populateAdminForms();
}

// ==================== PROFILE SECTION ====================
function populateAdminForms() {
  populateProfile();
  populateAbout();
  populateSkills();
  populateProjects();
  populateCertificates();
  populateEducation();
  populateContact();
}

// Profile Management
function populateProfile() {
  const profile = portfolioData.profile || {};
  
  document.getElementById("profileName").value = profile.name || "";
  document.getElementById("profileTitle").value = profile.title || "";
  document.getElementById("profileBio").value = profile.bio || "";
  document.getElementById("profileImage").value = profile.imageUrl || "";
  document.getElementById("profileResume").value = profile.resumeUrl || "";
}

window.updateProfile = async function() {
  try {
    const profileData = {
      name: document.getElementById("profileName").value,
      title: document.getElementById("profileTitle").value,
      bio: document.getElementById("profileBio").value,
      imageUrl: document.getElementById("profileImage").value,
      resumeUrl: document.getElementById("profileResume").value
    };
    
    await update(ref(db, "portfolioData/profile"), profileData);
    showMessage("Profile updated successfully!", "success");
  } catch (error) {
    showMessage("Error updating profile: " + error.message, "error");
  }
};

// ==================== ABOUT SECTION ====================
function populateAbout() {
  const about = portfolioData.about || {};
  document.getElementById("aboutDescription").value = about.description || "";
}

window.updateAbout = async function() {
  try {
    const aboutData = {
      description: document.getElementById("aboutDescription").value
    };
    
    await update(ref(db, "portfolioData/about"), aboutData);
    showMessage("About section updated successfully!", "success");
  } catch (error) {
    showMessage("Error updating about: " + error.message, "error");
  }
};

// ==================== SKILLS SECTION ====================
function populateSkills() {
  const skillsList = document.getElementById("skillsList");
  skillsList.innerHTML = "";
  
  if (portfolioData.skills) {
    Object.entries(portfolioData.skills).forEach(([id, skill]) => {
      addSkillRow(id, skill.name, skill.level);
    });
  }
}

function addSkillRow(id, name, level) {
  const skillsList = document.getElementById("skillsList");
  const row = document.createElement("div");
  row.className = "form-row";
  row.id = `skill-${id}`;
  
  row.innerHTML = `
    <input type="text" placeholder="Skill name" value="${name}" class="skill-name-input" data-id="${id}">
    <input type="number" placeholder="Level (%)" value="${level}" min="0" max="100" class="skill-level-input" data-id="${id}">
    <button type="button" onclick="deleteSkill('${id}')" class="btn-delete">Delete</button>
  `;
  
  skillsList.appendChild(row);
}

window.addSkill = function() {
  const skillName = document.getElementById("newSkillName").value.trim();
  const skillLevel = document.getElementById("newSkillLevel").value;
  
  if (!skillName) {
    showMessage("Please enter skill name", "error");
    return;
  }
  
  const skillId = Date.now().toString();
  addSkillRow(skillId, skillName, skillLevel);
  
  document.getElementById("newSkillName").value = "";
  document.getElementById("newSkillLevel").value = "50";
};

window.saveSkills = async function() {
  try {
    const skillsData = {};
    
    document.querySelectorAll(".skill-name-input").forEach((input) => {
      const id = input.dataset.id;
      const name = input.value.trim();
      const level = document.querySelector(`.skill-level-input[data-id="${id}"]`).value;
      
      if (name) {
        skillsData[id] = { name, level: parseInt(level) };
      }
    });
    
    await set(ref(db, "portfolioData/skills"), skillsData);
    showMessage("Skills updated successfully!", "success");
  } catch (error) {
    showMessage("Error saving skills: " + error.message, "error");
  }
};

window.deleteSkill = function(id) {
  document.getElementById(`skill-${id}`).remove();
};

// ==================== PROJECTS SECTION ====================
function populateProjects() {
  const projectsList = document.getElementById("projectsList");
  projectsList.innerHTML = "";
  
  if (portfolioData.projects) {
    Object.entries(portfolioData.projects).forEach(([id, project]) => {
      addProjectRow(id, project);
    });
  }
}

function addProjectRow(id, project) {
  const projectsList = document.getElementById("projectsList");
  const card = document.createElement("div");
  card.className = "form-card";
  card.id = `project-${id}`;
  
  card.innerHTML = `
    <input type="text" placeholder="Project title" value="${project.title}" class="project-title-input" data-id="${id}">
    <textarea placeholder="Project description" class="project-desc-input" data-id="${id}">${project.description}</textarea>
    <input type="text" placeholder="Tech stack (comma separated)" value="${project.techStack}" class="project-tech-input" data-id="${id}">
    <input type="url" placeholder="GitHub link" value="${project.githubLink}" class="project-github-input" data-id="${id}">
    <input type="url" placeholder="Live link" value="${project.liveLink}" class="project-live-input" data-id="${id}">
    <input type="url" placeholder="Image URL" value="${project.imageUrl}" class="project-image-input" data-id="${id}">
    <button type="button" onclick="deleteProject('${id}')" class="btn-delete">Delete Project</button>
  `;
  
  projectsList.appendChild(card);
}

window.addProject = function() {
  const projectId = Date.now().toString();
  const emptyProject = {
    title: "",
    description: "",
    techStack: "",
    githubLink: "",
    liveLink: "",
    imageUrl: ""
  };
  
  addProjectRow(projectId, emptyProject);
};

window.saveProjects = async function() {
  try {
    const projectsData = {};
    
    document.querySelectorAll(".project-title-input").forEach((input) => {
      const id = input.dataset.id;
      const title = input.value.trim();
      
      if (title) {
        projectsData[id] = {
          title,
          description: document.querySelector(`.project-desc-input[data-id="${id}"]`).value,
          techStack: document.querySelector(`.project-tech-input[data-id="${id}"]`).value,
          githubLink: document.querySelector(`.project-github-input[data-id="${id}"]`).value,
          liveLink: document.querySelector(`.project-live-input[data-id="${id}"]`).value,
          imageUrl: document.querySelector(`.project-image-input[data-id="${id}"]`).value
        };
      }
    });
    
    await set(ref(db, "portfolioData/projects"), projectsData);
    showMessage("Projects updated successfully!", "success");
  } catch (error) {
    showMessage("Error saving projects: " + error.message, "error");
  }
};

window.deleteProject = function(id) {
  document.getElementById(`project-${id}`).remove();
};

// ==================== CERTIFICATES SECTION ====================
function populateCertificates() {
  const certList = document.getElementById("certificatesList");
  certList.innerHTML = "";
  
  if (portfolioData.certificates) {
    Object.entries(portfolioData.certificates).forEach(([id, cert]) => {
      addCertificateRow(id, cert);
    });
  }
}

function addCertificateRow(id, cert) {
  const certList = document.getElementById("certificatesList");
  const card = document.createElement("div");
  card.className = "form-card";
  card.id = `cert-${id}`;
  
  card.innerHTML = `
    <input type="text" placeholder="Certificate title" value="${cert.title}" class="cert-title-input" data-id="${id}">
    <input type="text" placeholder="Organization" value="${cert.organization}" class="cert-org-input" data-id="${id}">
    <input type="text" placeholder="Date (e.g., Jan 2024)" value="${cert.date}" class="cert-date-input" data-id="${id}">
    <input type="url" placeholder="Certificate link" value="${cert.certificateLink}" class="cert-link-input" data-id="${id}">
    <button type="button" onclick="deleteCertificate('${id}')" class="btn-delete">Delete Certificate</button>
  `;
  
  certList.appendChild(card);
}

window.addCertificate = function() {
  const certId = Date.now().toString();
  const emptyCert = {
    title: "",
    organization: "",
    date: "",
    certificateLink: ""
  };
  
  addCertificateRow(certId, emptyCert);
};

window.saveCertificates = async function() {
  try {
    const certificatesData = {};
    
    document.querySelectorAll(".cert-title-input").forEach((input) => {
      const id = input.dataset.id;
      const title = input.value.trim();
      
      if (title) {
        certificatesData[id] = {
          title,
          organization: document.querySelector(`.cert-org-input[data-id="${id}"]`).value,
          date: document.querySelector(`.cert-date-input[data-id="${id}"]`).value,
          certificateLink: document.querySelector(`.cert-link-input[data-id="${id}"]`).value
        };
      }
    });
    
    await set(ref(db, "portfolioData/certificates"), certificatesData);
    showMessage("Certificates updated successfully!", "success");
  } catch (error) {
    showMessage("Error saving certificates: " + error.message, "error");
  }
};

window.deleteCertificate = function(id) {
  document.getElementById(`cert-${id}`).remove();
};

// ==================== EDUCATION SECTION ====================
function populateEducation() {
  const eduList = document.getElementById("educationList");
  eduList.innerHTML = "";
  
  if (portfolioData.education) {
    Object.entries(portfolioData.education).forEach(([id, edu]) => {
      addEducationRow(id, edu);
    });
  }
}

function addEducationRow(id, edu) {
  const eduList = document.getElementById("educationList");
  const card = document.createElement("div");
  card.className = "form-card";
  card.id = `edu-${id}`;
  
  card.innerHTML = `
    <input type="text" placeholder="Degree" value="${edu.degree}" class="edu-degree-input" data-id="${id}">
    <input type="text" placeholder="College/University" value="${edu.college}" class="edu-college-input" data-id="${id}">
    <input type="text" placeholder="Year (e.g., 2023)" value="${edu.year}" class="edu-year-input" data-id="${id}">
    <textarea placeholder="Description" class="edu-desc-input" data-id="${id}">${edu.description}</textarea>
    <button type="button" onclick="deleteEducation('${id}')" class="btn-delete">Delete Education</button>
  `;
  
  eduList.appendChild(card);
}

window.addEducation = function() {
  const eduId = Date.now().toString();
  const emptyEdu = {
    degree: "",
    college: "",
    year: "",
    description: ""
  };
  
  addEducationRow(eduId, emptyEdu);
};

window.saveEducation = async function() {
  try {
    const educationData = {};
    
    document.querySelectorAll(".edu-degree-input").forEach((input) => {
      const id = input.dataset.id;
      const degree = input.value.trim();
      
      if (degree) {
        educationData[id] = {
          degree,
          college: document.querySelector(`.edu-college-input[data-id="${id}"]`).value,
          year: document.querySelector(`.edu-year-input[data-id="${id}"]`).value,
          description: document.querySelector(`.edu-desc-input[data-id="${id}"]`).value
        };
      }
    });
    
    await set(ref(db, "portfolioData/education"), educationData);
    showMessage("Education updated successfully!", "success");
  } catch (error) {
    showMessage("Error saving education: " + error.message, "error");
  }
};

window.deleteEducation = function(id) {
  document.getElementById(`edu-${id}`).remove();
};

// ==================== CONTACT SECTION ====================
function populateContact() {
  const contact = portfolioData.contact || {};
  const socialLinks = portfolioData.socialLinks || {};
  
  document.getElementById("contactEmail").value = contact.email || "";
  document.getElementById("contactPhone").value = contact.phone || "";
  document.getElementById("contactLocation").value = contact.location || "";
  
  document.getElementById("socialGithub").value = socialLinks.github || "";
  document.getElementById("socialLinkedin").value = socialLinks.linkedin || "";
  document.getElementById("socialInstagram").value = socialLinks.instagram || "";
}

window.updateContact = async function() {
  try {
    const contactData = {
      email: document.getElementById("contactEmail").value,
      phone: document.getElementById("contactPhone").value,
      location: document.getElementById("contactLocation").value
    };
    
    const socialLinksData = {
      github: document.getElementById("socialGithub").value,
      linkedin: document.getElementById("socialLinkedin").value,
      instagram: document.getElementById("socialInstagram").value
    };
    
    await Promise.all([
      update(ref(db, "portfolioData/contact"), contactData),
      update(ref(db, "portfolioData/socialLinks"), socialLinksData)
    ]);
    
    showMessage("Contact information updated successfully!", "success");
  } catch (error) {
    showMessage("Error updating contact: " + error.message, "error");
  }
};

// ==================== UTILITY FUNCTIONS ====================
function showMessage(message, type) {
  const messageDiv = document.getElementById("message");
  messageDiv.textContent = message;
  messageDiv.className = `message ${type}`;
  messageDiv.style.display = "block";
  
  setTimeout(() => {
    messageDiv.style.display = "none";
  }, 4000);
}

window.logoutAdmin = async function() {
  try {
    await logout();
    window.location.href = "login.html";
  } catch (error) {
    showMessage("Error logging out: " + error.message, "error");
  }
};

window.previewPortfolio = function() {
  window.open("index.html", "_blank");
};
