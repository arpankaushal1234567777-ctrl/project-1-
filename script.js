// Verification State
let verifiedStudent = null;

// Load persisted verification if available
try {
  const stored = localStorage.getItem('verifiedStudent');
  if (stored) {
    verifiedStudent = JSON.parse(stored);
  }
} catch (_) {}

// Hostel Data (Boys and Girls hostels)
const hostels = {
  boys_junior: {
    rooms: generateRooms("Boys Junior", 20)
  },
  boys_senior: {
    rooms: generateRooms("Boys Senior", 20)
  },
  girls_junior: {
    rooms: generateRooms("Girls Junior", 20)
  },
  girls_senior: {
    rooms: generateRooms("Girls Senior", 20)
  }
};

// Function to create rooms
function generateRooms(type, count) {
  let rooms = [];
  for (let i = 1; i <= count; i++) {
    let capacity = i <= 10 ? 4 : (i <= 16 ? 3 : 2);
    rooms.push({
      id: `${type}-${i}`,
      name: `${type} Hostel - Room ${i}`,
      capacity: capacity,
      occupants: []
    });
  }
  return rooms;
}

function calculateAgeFromDOB(dobStr) {
  const day = parseInt(dobStr.substring(0, 2));
  const month = parseInt(dobStr.substring(2, 4));
  const year = parseInt(dobStr.substring(4, 8));
  
  const birthDate = new Date(year, month - 1, day); // month is 0-indexed in Date
  const today = new Date();
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

// Simple router: show/hide sections
function showSection(sectionId) {
  console.log('showSection called with:', sectionId);
  const sections = [
    "home-section",
    "verify-section", 
    "form-section",
    "guardian-section",
    "undertaking-section",
    "allotment-section",
    "payment-section",
    "hosteler-section",
    "about-section",
    "mess-section",
    "facilities-section",
    "rules-section"
  ];
  
  // Gate restricted sections until verification
  const restricted = new Set(["form-section", "guardian-section", "undertaking-section", "allotment-section", "payment-section"]);
  if (restricted.has(sectionId) && !verifiedStudent) {
    sectionId = "verify-section";
  }
  
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) {
      console.error('Section not found:', id);
      return;
    }
    if (id === sectionId) {
      el.classList.add("active");
      console.log('Showing section:', id);
    } else {
      el.classList.remove("active");
    }
  });
}

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, setting up event listeners...');

  // Home action buttons
  const btnStartRegister = document.getElementById("btnStartRegister");
  const btnHostelerLogin = document.getElementById("btnHostelerLogin");
  
  console.log('btnStartRegister found:', !!btnStartRegister);
  console.log('btnHostelerLogin found:', !!btnHostelerLogin);

  if (btnStartRegister) {
    btnStartRegister.addEventListener('click', function(e) {
      e.preventDefault();
      console.log('Register button clicked');
      showSection('verify-section');
    });
  }

  if (btnHostelerLogin) {
    btnHostelerLogin.addEventListener('click', function(e) {
      e.preventDefault();
      console.log('Hosteler login button clicked');
      showSection('hosteler-section');
    });
  }

  // Handle Verification Submission
  const verifyForm = document.getElementById("verifyForm");
  if (verifyForm) {
    verifyForm.addEventListener("submit", async function(e) {
      e.preventDefault();
      const rollno = document.getElementById("rollno").value.trim();
      const dob = document.getElementById("dob").value.trim();
      const messageDiv = document.getElementById("verifyMessage");

      messageDiv.textContent = "Verifying...";

      try {
        // Basic client-side validation per requirements
        if (!/^\d{6}$/.test(rollno)) {
          messageDiv.textContent = "Roll number must be 6 digits.";
          return;
        }
        if (!/^\d{8}$/.test(dob)) {
          messageDiv.textContent = "DOB must be 8 digits (DDMMYYYY).";
          return;
        }

        const res = await fetch("students.json", { cache: "no-store" });
        if (!res.ok) throw new Error("Unable to load students data");
        const students = await res.json();

        const match = students.find(s => String(s.rollno).trim() === rollno && String(s.dob).trim() === dob);
        if (match) {
          verifiedStudent = match;
          try { localStorage.setItem('verifiedStudent', JSON.stringify(match)); } catch (_) {}
  messageDiv.textContent = "Verified successfully.";
  document.getElementById("name").value = match.name;
document.getElementById("reg-dob").value = match.dob;
const ageInput = document.getElementById("age");
if (ageInput) {
  const age = calculateAgeFromDOB(match.dob);
  ageInput.value = age;
}

  // Auto-assign hostel based on course year and gender
  let assignedHostel = null;
          if (match.courseYear <= 2) {
            // Junior hostel for years 1-2
            assignedHostel = match.gender === "MALE" ? "boys_junior" : "girls_junior";
          } else {
            // Senior hostel for years 3-4
            assignedHostel = match.gender === "MALE" ? "boys_senior" : "girls_senior";
          }
          // Store the assigned hostel for later use
          verifiedStudent.assignedHostel = assignedHostel;

          showSection("form-section");
        } else {
          verifiedStudent = null;
          messageDiv.textContent = "Verification failed. Please check enrollment number and name.";
        }
      } catch (err) {
        verifiedStudent = null;
        messageDiv.textContent = "Error verifying. Please try again.";
        console.error(err);
      }
    });
  }

  // Handle Proceed to Undertaking
  const proceedToUndertaking = document.getElementById("proceedToUndertaking");
  if (proceedToUndertaking) {
    proceedToUndertaking.addEventListener("click", function(e) {
      e.preventDefault();
      
      if (!verifiedStudent) {
        alert("Please verify your enrollment number and name first.");
        showSection("verify-section");
        return;
      }

      // Validate form fields
      const name = document.getElementById("name").value;
      const year = document.getElementById("studyYear").value;
      const accommodation = document.getElementById("accommodation").value;
      const dob = document.getElementById("reg-dob").value.trim();
      
      if (!name || !year || !accommodation || !dob) {
        alert("Please fill all required fields before proceeding.");
        return;
      }
      
      // Validate DOB format
      if (!/^\d{8}$/.test(dob)) {
        alert("DOB must be 8 digits in DDMMYYYY format.");
        return;
      }

      // Update undertaking with student name
      document.getElementById("studentNameUndertaking").textContent = name;
      
      // Switch to guardian section
      showSection("guardian-section");
    });
  }

  // Handle Guardian Form Submission
  const guardianForm = document.getElementById("guardianForm");
  if (guardianForm) {
    guardianForm.addEventListener("submit", function(e) {
      e.preventDefault();
      
      // Validate guardian form fields
      const guardianName = document.getElementById("guardianName").value;
      const guardianRelation = document.getElementById("guardianRelation").value;
      const guardianContact = document.getElementById("guardianContact").value;
      const guardianAddress = document.getElementById("guardianAddress").value;
      
      if (!guardianName || !guardianRelation || !guardianContact || !guardianAddress) {
        alert("Please fill all required fields in the guardian form.");
        return;
      }
      
      // Validate guardian contact format
      if (!/^\d{10}$/.test(guardianContact)) {
        alert("Guardian contact must be 10 digits.");
        return;
      }

      // Switch to undertaking section after successful guardian form submission
      showSection("undertaking-section");
    });
  }

  // Handle Back to Registration
  const backToRegistration = document.getElementById("backToRegistration");
  if (backToRegistration) {
    backToRegistration.addEventListener("click", function(e) {
      e.preventDefault();
      showSection("form-section");
    });
  }

  // Handle Undertaking Agreement Checkbox
  const agreeUndertaking = document.getElementById("agreeUndertaking");
  if (agreeUndertaking) {
    agreeUndertaking.addEventListener("change", function(e) {
      const submitBtn = document.getElementById("submitRegistration");
      if (submitBtn) {
        submitBtn.disabled = !e.target.checked;
      }
    });
  }

  // Handle Final Registration Submission
  const submitRegistration = document.getElementById("submitRegistration");
  if (submitRegistration) {
    submitRegistration.addEventListener("click", function(e) {
      e.preventDefault();
      
      if (!document.getElementById("agreeUndertaking").checked) {
        alert("Please agree to the undertaking before submitting.");
        return;
      }
      
      // Proceed with the original form submission logic
      submitRegistrationForm();
    });
  }

  // Handle Lost Item Report
  const lostItemForm = document.getElementById("lostItemForm");
  if (lostItemForm) {
    lostItemForm.addEventListener("submit", async function(e) {
      e.preventDefault();
      const name = document.getElementById("lostName").value.trim();
      const description = document.getElementById("lostDescription").value.trim();
      const date = document.getElementById("lostDate").value.trim();
      const location = document.getElementById("lostLocation").value.trim();
      const contact = document.getElementById("lostContact").value.trim();
      
      if (!name || !description || !date || !location) {
        alert("Please fill all required fields for lost item report.");
        return;
      }
      
      // Find current hostler
      const hostler = JSON.parse(localStorage.getItem('currentHosteler'));
      if (!hostler) {
        alert("No hostler session found.");
        return;
      }
      
      // Update lost items in Hostlers.json
      try {
        const res = await fetch("Hostlers.json", { cache: "no-store" });
        const data = await res.json();
        
        const index = data.findIndex(h => h.rollno === hostler.rollno);
        if (index !== -1) {
          data[index].lostItems.push({ name, description, date, location, contact });
          await fetch("Hostlers.json", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          alert("Lost item reported successfully.");
          e.target.reset();
        } else {
          alert("Hostler not found in database.");
        }
      } catch (err) {
        console.error("Error reporting lost item:", err);
        alert("Failed to report lost item. Please try again.");
      }
    });
  }

  // Handle Found Item Report
  const foundItemForm = document.getElementById("foundItemForm");
  if (foundItemForm) {
    foundItemForm.addEventListener("submit", async function(e) {
      e.preventDefault();
      const name = document.getElementById("foundName").value.trim();
      const description = document.getElementById("foundDescription").value.trim();
      const date = document.getElementById("foundDate").value.trim();
      const location = document.getElementById("foundLocation").value.trim();
      const contact = document.getElementById("foundContact").value.trim();
      
      if (!name || !description || !date || !location) {
        alert("Please fill all required fields for found item report.");
        return;
      }
      
      // Find current hostler
      const hostler = JSON.parse(localStorage.getItem('currentHosteler'));
      if (!hostler) {
        alert("No hostler session found.");
        return;
      }
      
      // Update found items in Hostlers.json
      try {
        const res = await fetch("Hostlers.json", { cache: "no-store" });
        const data = await res.json();
        
        const index = data.findIndex(h => h.rollno === hostler.rollno);
        if (index !== -1) {
          data[index].foundItems.push({ name, description, date, location, contact });
          await fetch("Hostlers.json", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          alert("Found item reported successfully.");
          e.target.reset();
        } else {
          alert("Hostler not found in database.");
        }
      } catch (err) {
        console.error("Error reporting found item:", err);
        alert("Failed to report found item. Please try again.");
      }
    });
  }

  // Handle hosteler form
  const hostelerForm = document.getElementById('hostelerForm');
  if (hostelerForm) {
    hostelerForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const roll = document.getElementById('hRollno').value.trim();
      const dob = document.getElementById('hDob').value.trim();
      const msg = document.getElementById('hostelerMessage');
      msg.textContent = 'Verifying...';
      try {
        if (!/^\d{6}$/.test(roll)) { msg.textContent = 'Invalid enrollment number.'; return; }
        if (!/^\d{8}$/.test(dob)) { msg.textContent = 'Invalid date of birth.'; return; }
        const res = await fetch('Hostlers.json', { cache: 'no-store' });
        const hostlers = await res.json();
        const ok = hostlers.find(h => String(h.rollno) === roll && String(h.dob) === dob);
        if (ok) {
          msg.textContent = 'Login successful.';
          try { localStorage.setItem('currentHosteler', JSON.stringify(ok)); } catch (_) {}
          setTimeout(() => { window.location.href = 'hosteler.html'; }, 600);
        } else {
          msg.textContent = 'Details not found.';
        }
      } catch (err) {
        console.error(err);
        msg.textContent = 'Error verifying. Try again.';
      }
    });
  }

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // If a target section is requested via URL (e.g., index.html?target=form-section), navigate to it
  try {
    const params = new URLSearchParams(window.location.search);
    const target = params.get('target');
    if (target) {
      showSection(target);
    }
  } catch (_) {}
});

// Original form submission logic (now in a separate function)
function submitRegistrationForm() {
  if (!verifiedStudent) {
    alert("Please verify your roll no and name first.");
    showSection("verify-section");
    return;
  }

  const name = document.getElementById("name").value;
  const year = document.getElementById("studyYear").value;
  const accommodation = parseInt(document.getElementById("accommodation").value);
  const habits = Array.from(document.querySelectorAll(".checkbox-group input:checked")).map(cb => cb.value);
  const rollno = verifiedStudent.rollno;
  const dob = verifiedStudent.dob;

  const newHostler = {
    name,
    rollno,
    dob,
    year,
    accommodation,
    habits,
    lostItems: [], // Initialize empty arrays
    foundItems: []
  };

  // Store registration info using the PHP script
  fetch('register.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newHostler)
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        alert(data.message);
        // Continue with room allotment and UI update only if registration was successful
        // Use the auto-assigned hostel
        const hostel = verifiedStudent.assignedHostel;
        let selectedHostel = hostels[hostel];
        let allocatedRoom = null;

        // Simple allocation: find first available matching accommodation
        for (let room of selectedHostel.rooms) {
          if (room.capacity === accommodation && room.occupants.length < room.capacity) {
            room.occupants.push({ name, year, habits });
            allocatedRoom = room;
            break;
          }
        }

        // Switch section
        showSection("allotment-section");

        const roomListDiv = document.getElementById("roomList");
        roomListDiv.innerHTML = "";

        if (allocatedRoom) {
          roomListDiv.innerHTML = `<h3>Allocated: ${allocatedRoom.name}</h3>`;
        } else {
          roomListDiv.innerHTML = `<p>No available room found for your choice.</p>`;
        }

        // Show all rooms with occupants
        selectedHostel.rooms.forEach(room => {
          const div = document.createElement("div");
          div.classList.add("room-card");
          div.innerHTML = `
            <strong>${room.name} (Capacity: ${room.capacity})</strong><br>
            Occupants: ${room.occupants.map(o => o.name).join(", ") || "None"}
          `;
          roomListDiv.appendChild(div);
        });

      } else {
        alert("Registration failed: " + data.message);
      }
    })
    .catch(error => {
      console.error('Error storing registration info:', error);
      alert("An error occurred during registration. Please try again.");
    });
}
