const checklistData = {
  sky: {
    outletTitle: "Sky Roof Top",
    metaFields: [
      { label: "Staff In Charge", key: "staff" },
      { label: "Midle", key: "midle" },
      { label: "Afternoon/Split", key: "afternoon" }
    ],
    hasShiftCol: true,
    signatures: ["Staff In Charge", "FBS Leader", "FB Admin"],
    preparedLabel: "",
    groups: [
      {
        no: "1",
        shift: "morning/Midle",
        jobDesc: "D.Preparation at sky",
        tasks: [
          "-Cleaning table and chair",
          "-Set up place mate, salt and papper,tent card, Cutlery at Table (With Plastic OPP)",
          "-Prepare lunch/dinner buffet if any",
          "-Turn On Audio Music at sky",
          "-Prepare and cleaning sky bar (Prepare symple syrup, biang tea,etc)",
          "-Prepare/ set up wellcome drink and tea time",
          "-Coordination with kitchen related sold item and special menu",
          "-Ensure stock bar is ready to sell",
          "-Make sure the tray is clean"
        ]
      },
      {
        no: "",
        shift: "Afternoon/split",
        jobDesc: "B. Sky Operation",
        tasks: [
          "- Handle alacarte, lunch, dinner, or banquet event"
        ]
      },
      {
        no: "",
        shift: "",
        jobDesc: "C. Closing",
        tasks: [
          "-Washing Tray",
          "-Polishing Cutlery, Chinaware, and Glassware",
          "-Closing cashier",
          "-Make daily report and share it to group"
        ]
      }
    ]
  },

  legacy: {
    outletTitle: "THE LEGACY COFFEE SHOP",
    metaFields: [
      { label: "Staff In Charge", key: "staff" },
      { label: "Morning", key: "morning" },
      { label: "Afternoon", key: "afternoon" },
      { label: "Night", key: "night" }
    ],
    hasShiftCol: true,
    signatures: ["Staff In Charge", "FBS Leader", "Fb admin"],
    preparedLabel: "Prepared By,",
    groups: [
      {
        no: "1",
        shift: "Midle Shift/ Split",
        jobDesc: "D.Preparation Legacy",
        tasks: [
          "-Cleaning table and chair",
          "-Set up place mate, salt and papper,tent card, Cutlery at Table (With Plastic OPP)",
          "-Prepare lunch buffet if any",
          "-Turn On Audio Music at Legacy Coffee Shop",
          "-Prepare and cleaning legacy bar (Prepare symple syrup, biang tea,etc)",
          "-Prepare Cutlery For Room Service Ready To Used (w/ Plastic OPP)",
          "-Prepare amenities for Villa and VIP Treatment at 12.00 Noon",
          "-Coordination with kitchen related sold item and special menu",
          "-Ensure stock bar is ready to sell",
          "-Make sure the tray is clean"
        ]
      },
      {
        no: "",
        shift: "Afternoon shift",
        jobDesc: "B. Legacy Operation",
        tasks: [
          "- Handle alacarte, room service, lunch, dinner, or banquet event",
          "-Do Check Floor start at 12 Noon,1 pm, 2 pm, 5 pm, 9 pm"
        ]
      },
      {
        no: "",
        shift: "",
        jobDesc: "c. Bar Closing",
        tasks: [
          "-Washing tray",
          "-Polishing Cutlery, Chinaware, and Glassware",
          "-Closing cashier",
          "-Make daily report and share it to group"
        ]
      }
    ]
  },

  sunshine: {
    outletTitle: "Outlet : Sunshine",
    metaFields: [
      { label: "Staff in Charge", key: "staff" }
    ],
    hasShiftCol: false,
    signatures: ["Staff In Charge", "FBS Leader", "FB Admin"],
    preparedLabel: "Prepare By,",
    groups: [
      {
        no: "1",
        jobDesc: "Breakfast Preparation<br>For Night Shift",
        tasks: [
          "-Set up breakfast",
          "-Prepare bev for breakfast (Juice, infused water, Hot Coffe, Hot Tea, Hot Jingger)",
          "-Re-cleaning table and chair",
          "-Set up Salt and Pepper shaker",
          "-Set up Food Tag",
          "-Ensure all chinaware-glassware-cutleries on the buffet properly",
          "-Ensure breakfast buffet ready at 5.45 Am"
        ]
      },
      {
        no: "2",
        jobDesc: "Breakfast Operation<br>For Morning Shift",
        tasks: [
          "-Arrive and ensure personal grooming meets hotel standards.",
          "-Check the cleanliness of the restaurant, buffet and service station areas.",
          "-Ensure that lighting, air conditioning, music and operational equipment are ready.",
          "-Set up the buffet line in accordance with standard procedures.",
          "-Check that chafing dishes, soup warmers, juice dispensers and coffee machines are fully stocked.",
          "-Prepare cutlery, crockery, glassware, napkins and condiments.",
          "-Ensure all food is labelled with menu tags.",
          "-Check that the temperature of hot food is at least 60°C.",
          "-Check that the temperature of cold food is no more than 5°C.",
          "-Coordinate with the kitchen regarding today's menu.",
          "-Ensure the guest area is safe and free from hazards (slippery floors, cables, etc.).",
          "-Handle breakfast",
          "-Get min 4 guest comment during breakfast time",
          "-Check quality and quantity food and beverage on buffet",
          "-Ensuring the buffet area does not become messy due to food spills."
        ]
      },
      {
        no: "3",
        jobDesc: "Breakfast Closing<br>For Morning Shift",
        tasks: [
          "-Coordination with steward/kitchen to clear up buffet",
          "-Ensure that all area breakfast including kitchen sunshine at 11 am is clean",
          "-Cleaning Buffet Area",
          "-Do clean as you go",
          "-Clear up tableware at villa",
          "-Re set up room dan aminities vip"
        ]
      },
      {
        no: "4",
        jobDesc: "Restaurant Cleaning<br>For Morning Shift",
        tasks: [
          "Clean all tables and chairs.",
          "Arrange the tables according to the standard layout.",
          "Sweep the entire restaurant area.",
          "Mop the floor using disinfectant.",
          "Clean the corners of the room.",
          "Clean the area underneath the tables and chairs.",
          "Clean handrails and door or stair handles.",
          "Empty all waste bins.",
          "Replace the bin liners."
        ]
      },
      {
        no: "5",
        jobDesc: "Preparation For Alacarte<br>For Morning Shift",
        tasks: [
          "-Prepare and cleaning Pantry Area/ Bar (Prepare symple syrup, biang tea)",
          "-Cleaning table and chair",
          "-Set Up P, salt and papper, and tent card FB Promotion",
          "-Prepare Cutlery For Set Up at Table (With Plastic OPP)",
          "-Prepare Cutlery For Room Service Ready To Used (w/ Plastic OPP)",
          "-Coordination with kitchen related sold item and special menu",
          "-Handle ala carte, Lunch, dinner or bqt event"
        ]
      }
    ]
  },

  banquet: {
    outletTitle: "BANQUET",
    metaFields: [
      { label: "Shift — Morning", key: "morning" },
      { label: "Afternoon", key: "afternoon" },
      { label: "Night", key: "night" }
    ],
    hasShiftCol: true,
    signatures: ["Staff In Charge", "FB/BQT Captain", "FB Admin"],
    preparedLabel: "Prepared By,",
    groups: [
      {
        no: "1",
        shift: "Morning/Afternoon/<br>Night shift",
        jobDesc: "A. Banquet Preparation",
        tasks: [
          "-Chek beo and memo update",
          "-Prepare Event",
          "-Make sure linen in clean and proper",
          "-Set up meeting kit",
          "-Set up buffet/Stall for banquet event & buffet decoration",
          "-Set up jack stand at all event",
          "-Make sure the tray is clean"
        ]
      },
      {
        no: "",
        shift: "",
        jobDesc: "A. Banquet Operation",
        tasks: [
          "-Handle event",
          "-Check quality and quantity food and beverage on buffet",
          "-Get min 3 guest comment during lunch/dinner time"
        ]
      },
      {
        no: "",
        shift: "",
        jobDesc: "C. Banquet Closing",
        tasks: [
          "-Coordination with steward/kitchen to clear up buffet",
          "-Take out table and chair, take out buffet, makesure area is clean",
          "-Make sure the banquet store is tidy",
          "-Do clean as you go"
        ]
      },
      {
        no: "",
        shift: "",
        jobDesc: "D. Other",
        tasks: [
          "-Ensure stock, meeting kit is ready at bqt store",
          "-Make sure the dirty linen is scheduled for laundry",
          "-Polishing chineware, glassware, and cutlery",
          "-Cleaning banquet area (bqt store, salasar, etc)"
        ]
      },
      {
        no: "",
        shift: "",
        jobDesc: "E. Today Event :",
        isTodayEvent: true,
        tasks: ["", "", ""]
      }
    ]
  }
};

let currentOutlet = 'sky';
let rayzLogoPath = 'assets/images/logo-rayz.jpg';
const STORAGE_PREFIX = 'rayz_fbs_checklist_v4_';

function initChecklist(logoPath) {
  if (logoPath) rayzLogoPath = logoPath;
  renderChecklistSheet();
}

function getStorageKey(outlet) {
  return STORAGE_PREFIX + outlet;
}

function loadOutletState(outlet) {
  try {
    const raw = localStorage.getItem(getStorageKey(outlet));
    return raw ? JSON.parse(raw) : { date: '', meta: {}, statuses: {}, remarks: {}, customTasks: {} };
  } catch (e) {
    return { date: '', meta: {}, statuses: {}, remarks: {}, customTasks: {} };
  }
}

function saveOutletState(outlet, state) {
  try {
    localStorage.setItem(getStorageKey(outlet), JSON.stringify(state));
  } catch (e) {}
}

function switchOutlet(btn) {
  document.querySelectorAll('.outlet-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentOutlet = btn.getAttribute('data-outlet');
  renderChecklistSheet();
}

function resetToDefaultDone() {
  const state = loadOutletState(currentOutlet);
  state.statuses = {};
  saveOutletState(currentOutlet, state);
  renderChecklistSheet();
}

function toggleTaskStatus(taskId, type) {
  const state = loadOutletState(currentOutlet);
  state.statuses[taskId] = type;
  saveOutletState(currentOutlet, state);

  const doneCb = document.getElementById(`done_${taskId}`);
  const notYetCb = document.getElementById(`notyet_${taskId}`);
  if (doneCb && notYetCb) {
    doneCb.checked = (type === 'done');
    notYetCb.checked = (type === 'notyet');
  }
  updateProgressBar();
}

function saveMetaField(key, value) {
  const state = loadOutletState(currentOutlet);
  if (key === 'date') {
    state.date = value;
  } else {
    state.meta[key] = value;
  }
  saveOutletState(currentOutlet, state);
}

function saveRemark(taskId, value) {
  const state = loadOutletState(currentOutlet);
  state.remarks[taskId] = value;
  saveOutletState(currentOutlet, state);
}

function saveCustomTask(taskId, value) {
  const state = loadOutletState(currentOutlet);
  state.customTasks[taskId] = value;
  saveOutletState(currentOutlet, state);
}

function updateProgressBar() {
  const doneBoxes = document.querySelectorAll('.chk-done');
  const total = doneBoxes.length;
  let doneCount = 0;
  doneBoxes.forEach(cb => {
    if (cb.checked) doneCount++;
  });
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const counterEl = document.getElementById('progress-counter');
  const fillEl = document.getElementById('progress-fill');
  if (counterEl) counterEl.textContent = `${doneCount} / ${total} Done (${pct}%)`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

function renderChecklistSheet() {
  const container = document.getElementById('checklist-sheet-container');
  if (!container) return;

  if (currentOutlet === 'sky') {
    container.classList.add('print-sky-portrait');
  } else {
    container.classList.remove('print-sky-portrait');
  }

  const data = checklistData[currentOutlet];
  const state = loadOutletState(currentOutlet);
  let rowsHTML = '';
  let taskCounter = 0;

  data.groups.forEach((group, gIdx) => {
    group.tasks.forEach((taskText, tIdx) => {
      const taskId = `${gIdx}_${tIdx}`;
      rowsHTML += '<tr>';
      if (tIdx === 0) {
        rowsHTML += `<td class="center-cell" rowspan="${group.tasks.length}">${group.no}</td>`;
        if (data.hasShiftCol) {
          rowsHTML += `<td class="center-cell" rowspan="${group.tasks.length}">${group.shift || ''}</td>`;
        }
        rowsHTML += `<td rowspan="${group.tasks.length}"><strong>${group.jobDesc}</strong></td>`;
      }

      if (group.isTodayEvent) {
        const savedEvent = state.customTasks[taskId] || '';
        rowsHTML += `
          <td contenteditable="true" onblur="saveCustomTask('${taskId}', this.innerText)">${savedEvent}</td>
          <td class="center-cell"></td>
          <td class="center-cell"></td>
          <td contenteditable="true" onblur="saveRemark('${taskId}', this.innerText)">${state.remarks[taskId] || ''}</td>
        `;
      } else {
        taskCounter++;
        const status = state.statuses[taskId] || 'done';
        const isDone = status === 'done';
        const isNotYet = status === 'notyet';
        const savedRemark = state.remarks[taskId] || '';

        rowsHTML += `
          <td>${taskText}</td>
          <td class="center-cell">
            <input type="checkbox" id="done_${taskId}" class="chk-box chk-done" ${isDone ? 'checked' : ''} onchange="toggleTaskStatus('${taskId}', this.checked ? 'done' : 'none')">
          </td>
          <td class="center-cell">
            <input type="checkbox" id="notyet_${taskId}" class="chk-box not-yet" ${isNotYet ? 'checked' : ''} onchange="toggleTaskStatus('${taskId}', this.checked ? 'notyet' : 'none')">
          </td>
          <td contenteditable="true" onblur="saveRemark('${taskId}', this.innerText)">${savedRemark}</td>
        `;
      }
      rowsHTML += '</tr>';
    });
  });

  const shiftHeader = data.hasShiftCol ? '<th rowspan="2" style="width:12%;">Shift</th>' : '';
  const metaFieldsHTML = data.metaFields.map(f => {
    const val = state.meta[f.key] || '';
    return `<span>${f.label} : <span class="inline-fill" contenteditable="true" onblur="saveMetaField('${f.key}', this.innerText)">${val}</span></span>`;
  }).join(' &nbsp;&nbsp;&nbsp; ');

  container.innerHTML = `
    <div class="doc-top-banner">
      <img src="${rayzLogoPath}" alt="Rayz UMM Hotel Malang">
      <div class="doc-title-center">
        <h2>JOB DESCRIPTION - TASK LIST PER SHIFT</h2>
        <h3>FOOD &amp; BEVERAGE SERVICE</h3>
      </div>
      <div style="width:54px;"></div>
    </div>

    <div class="doc-meta-box">
      <div>Date : <input type="date" class="inline-date-input" value="${state.date || ''}" onchange="saveMetaField('date', this.value)"></div>
      <div>${metaFieldsHTML}</div>
      <div class="doc-outlet-label">${data.outletTitle}</div>
    </div>


    <table class="task-table">
      <thead>
        <tr>
          <th rowspan="2" style="width:4%;">No</th>
          ${shiftHeader}
          <th rowspan="2" style="width:18%;">Job Description</th>
          <th rowspan="2">Task List</th>
          <th colspan="2" style="width:12%;">Result</th>
          <th rowspan="2" style="width:14%;">Remark</th>
        </tr>
        <tr>
          <th style="width:6%;">Done</th>
          <th style="width:6%;">Not Yet</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHTML}
      </tbody>
    </table>

    <div class="sig-section">
      <div>
        <div>${data.preparedLabel || '&nbsp;'}</div>
        <div class="sig-space"></div>
        <div><strong>${data.signatures[0]}</strong></div>
      </div>
      <div>
        <div>Acknowledge By,</div>
        <div class="sig-space"></div>
        <div><strong>${data.signatures[1]}</strong></div>
      </div>
      <div>
        <div>Acknowledge By,</div>
        <div class="sig-space"></div>
        <div><strong>${data.signatures[2]}</strong></div>
      </div>
    </div>
  `;

  updateProgressBar();
}

function printChecklist() {
  let styleTag = document.getElementById('dynamic-page-orientation');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'dynamic-page-orientation';
    document.head.appendChild(styleTag);
  }

  // Jika outlet yang aktif adalah 'sky', gunakan A4 portrait; selain itu A4 landscape
  if (currentOutlet === 'sunshine') {
    styleTag.innerHTML = '@media print { @page { size: A4 portrait; margin: 0.5cm; } }';
  } else {
    styleTag.innerHTML = '@media print { @page { size: A4 landscape; margin: 0.4cm; } }';
  }

  window.print();
}
