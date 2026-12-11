/**
 * Interactive Developer Console
 * Handles shell commands: help, bio, skills, projects, certs, contact, health, sudo hire, repo, clear
 */
(function () {
  const terminalInput = document.getElementById('terminal-input');
  const terminalBody = document.getElementById('terminal-body');
  const hintChips = document.querySelectorAll('.terminal-hint-chip');

  if (!terminalInput || !terminalBody) return;

  const COMMANDS = {
    help: `Available commands:
  • bio         - Academic & engineering profile summary
  • skills      - Core programming, AI, web & embedded stack
  • projects    - Verified portfolio projects & GitHub repos
  • certs       - Internships & verified certifications
  • contact     - Direct email and social profiles
  • health      - Inspect portfolio data & runtime status
  • sudo hire   - Internship & fresher outreach details
  • repo        - Portfolio GitHub repository & live site URL
  • clear       - Clear console output`,

    bio: `Ravinithishkumar S
Program:   B.E. Electronics & Communication Engineering (2024–2028)
College:   VSB Engineering College, Karur (CGPA: 8.21)
Location:  Theni, Tamil Nadu, India (IST / UTC+5:30)
Focus:     Hardware Engineering, Embedded Systems, VLSI Fundamentals, Full-Stack Web & AI`,

    skills: `Technical Stack:
Programming:   Python, C++, Java
AI & Vision:   OpenCV, YOLOv8, PyTorch, Generative AI & NLP fundamentals
Web & Backend: HTML5, CSS3 (Flexbox & Grid), React.js, FastAPI, Node.js, Express
Databases:     MySQL, Firebase
Embedded:      Arduino IDE, Microcontrollers, Sensor Interfacing, Git & Postman`,

    projects: `Verified Projects (GitHub: ravi-nithishkumar):
[1] NIECP-AI                   - Industrial compliance & regulatory platform (SIH 2026)
[2] SMART-TOURIST-SAFETY-SYSTEM- Travel safety maps, risk scoring & SOS platform
[3] BANKING-ACCOUNT-MANAGER    - TypeScript multi-account ledger & Chart.js dashboard
[4] CineWave (booking-tickets) - Interactive cinema hall seat selector & web checkout
[5] AI Doubt-Solving Chat Agent- Real-time conversational Q&A web tool
[6] Low-Poly Wooden Crate      - Blender Python 3D asset (Live GitHub Pages demo)
[7] Personal Portfolio         - Responsive HTML5/CSS3 resume platform`,

    contact: `Direct Communication:
• Email:    ravinithishkumar2006@gmail.com
• Phone:    +91 6383637001
• GitHub:   https://github.com/ravi-nithishkumar
• LinkedIn: https://www.linkedin.com/in/ravi-nithishkumar-s-81a246332/
• Location: Theni, Tamil Nadu, India`,

    'sudo hire': `[STATUS: OPEN FOR INTERNSHIPS & ENTRY-LEVEL ROLES]
Name: Ravinithishkumar S (B.E. ECE 2024–2028, CGPA 8.21)
Interests: Software Engineering, Full-Stack Web, AI/CV, and Embedded/IoT Internships
Reach out directly: ravinithishkumar2006@gmail.com or submit the contact form below.`,

    certs: `Internships & Verified Certifications:
• Pegasystems National Internship — Workflow Automation (AICTE SmartBridge, PEGA-SW-NIP-2026-231)
• Embedded Systems Engineering Intern — New Technology Career Solutions (NTCS26I/T780)
• Industrial Telecommunications Trainee — BSNL, Madurai SSA (2025)
• Google Cloud GenAI Studio & BERT, Cisco IoT, Infosys Java & NLP, Salesforce Agentforce`,

    certificates: `Internships & Verified Certifications:
• Pegasystems National Internship — Workflow Automation (AICTE SmartBridge, PEGA-SW-NIP-2026-231)
• Embedded Systems Engineering Intern — New Technology Career Solutions (NTCS26I/T780)
• Industrial Telecommunications Trainee — BSNL, Madurai SSA (2025)
• Google Cloud GenAI Studio & BERT, Cisco IoT, Infosys Java & NLP, Salesforce Agentforce`,

    date: () => new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }) + ' (IST)'
  };

  function appendOutput(cmd, output) {
    const row = document.createElement('div');
    row.className = 'terminal-line';

    const promptSpan = document.createElement('span');
    promptSpan.className = 'terminal-prompt';
    promptSpan.textContent = 'visitor@portfolio:~$';

    const cmdSpan = document.createElement('span');
    cmdSpan.className = 'terminal-command';
    cmdSpan.textContent = ` ${cmd}`;

    row.appendChild(promptSpan);
    row.appendChild(cmdSpan);

    if (output) {
      const respDiv = document.createElement('div');
      respDiv.className = 'terminal-response';
      respDiv.textContent = output;
      row.appendChild(respDiv);
    }

    terminalBody.appendChild(row);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  async function executeCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      terminalBody.innerHTML = '';
      return;
    }

    if (cmd === 'health' || cmd === 'curl health') {
      const isGhPages = window.location.hostname.endsWith('github.io');
      appendOutput(rawCmd, isGhPages ? 'Checking portfolio static snapshot...' : 'Probing /api/health...');
      try {
        const res = await fetch(isGhPages ? './data/portfolio_data.json' : '/api/health');
        const data = await res.json();
        if (isGhPages && data && data.data) {
          appendOutput('', JSON.stringify({
            status: 'healthy',
            mode: 'github-pages-static',
            projects: (data.data.projects || []).length,
            skills: (data.data.skills || []).length,
            certificates: (data.data.certificates || []).length
          }, null, 2));
        } else {
          appendOutput('', JSON.stringify(data, null, 2));
        }
      } catch (err) {
        appendOutput('', 'Status: Standalone browser mode active.');
      }
      return;
    }

    if (cmd === 'repo') {
      appendOutput(rawCmd, 'Source Repository: https://github.com/ravi-nithishkumar/Portfolio\nLive Site: https://ravi-nithishkumar.github.io/Portfolio/\nBranch: main (source) & gh-pages (static build)');
      return;
    }

    if (COMMANDS[cmd]) {
      const resp = typeof COMMANDS[cmd] === 'function' ? COMMANDS[cmd]() : COMMANDS[cmd];
      appendOutput(rawCmd, resp);
    } else {
      appendOutput(rawCmd, `command not found: ${cmd}. Type "help" for available commands.`);
    }
  }

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = terminalInput.value;
      terminalInput.value = '';
      executeCommand(val);
    }
  });

  hintChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd') || chip.textContent.trim();
      executeCommand(cmd);
      terminalInput.focus();
    });
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const terminalSection = document.getElementById('terminal-section');
      if (terminalSection) {
        terminalSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => terminalInput.focus(), 400);
      }
    }
  });
})();
