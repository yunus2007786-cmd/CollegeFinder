"use strict";

const SHORTLIST_KEY = "collegeFinderShortlist";
const CHECKLIST_KEY = "collegeFinderApplicationChecklist";
const applicationSteps = [
    "Check eligibility and course availability",
    "Confirm current fees and application deadlines",
    "Prepare the required documents",
    "Submit through the official college portal and save your application number"
];
const colleges = window.collegeDirectory;
const collegeGrid = document.getElementById("collegeGrid");
const resultsSummary = document.getElementById("resultsSummary");
const emptyDirectory = document.getElementById("emptyDirectory");
const compareNavCount = document.getElementById("compareNavCount");
const compareGrid = document.getElementById("compareGrid");
const compareEmpty = document.getElementById("compareEmpty");
const compareMessage = document.getElementById("compareMessage");
const applicationPlans = document.getElementById("applicationPlans");
const applicationPlanMessage = document.getElementById("applicationPlanMessage");
const applicationDialog = document.getElementById("applicationDialog");
const applicationPreparationForm = document.getElementById("applicationPreparationForm");
const applicationCourse = document.getElementById("applicationCourse");
const applicationPreparationResult = document.getElementById("applicationPreparationResult");
let preparedApplicationCollege = null;

function readShortlist() {
    try {
        const stored = JSON.parse(window.localStorage.getItem(SHORTLIST_KEY) || "[]");
        if (!Array.isArray(stored)) {
            throw new Error("Saved college list has an invalid format.");
        }
        return stored.filter(function(id) {
            return typeof id === "string" && colleges.some(function(college) {
                return college.id === id;
            });
        });
    } catch (error) {
        console.error("Unable to read the saved college list.", error);
        showCompareMessage("Saved colleges could not be read. Check your browser storage.");
        return [];
    }
}

function readChecklistState() {
    try {
        const stored = JSON.parse(window.localStorage.getItem(CHECKLIST_KEY) || "{}");
        if (!stored || Array.isArray(stored) || typeof stored !== "object") {
            throw new Error("Saved application checklist has an invalid format.");
        }
        return stored;
    } catch (error) {
        console.error("Unable to read application checklist.", error);
        showApplicationPlanMessage("Your saved checklist could not be read from this browser.");
        return {};
    }
}

function showApplicationPlanMessage(text) {
    if (applicationPlanMessage) {
        applicationPlanMessage.textContent = text;
    }
}

function saveChecklistState() {
    try {
        window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklistState));
        showApplicationPlanMessage("Checklist progress is saved in this browser.");
        return true;
    } catch (error) {
        console.error("Unable to save application checklist.", error);
        showApplicationPlanMessage("Checklist progress could not be saved in this browser.");
        return false;
    }
}

let shortlist = readShortlist();
let checklistState = readChecklistState();

function showCompareMessage(text) {
    if (compareMessage) {
        compareMessage.textContent = text;
    }
}

function saveShortlist() {
    try {
        window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
        updateShortlistCount();
        return true;
    } catch (error) {
        console.error("Unable to save the college shortlist.", error);
        showCompareMessage("Could not save your shortlist in this browser.");
        return false;
    }
}

function updateShortlistCount() {
    if (compareNavCount) {
        compareNavCount.textContent = shortlist.length;
    }
}

function formatFee(amount) {
    if (amount >= 100000) {
        const lakh = amount / 100000;
        return "₹" + (Number.isInteger(lakh) ? lakh : lakh.toFixed(1)) + " lakh";
    }
    return "₹" + new Intl.NumberFormat("en-IN").format(amount);
}

function createTag(text) {
    const tag = document.createElement("span");
    tag.className = "college-tag";
    tag.textContent = text;
    return tag;
}

function openApplicationPreparation(college) {
    preparedApplicationCollege = college;
    document.getElementById("applicationDialogTitle").textContent =
        "Prepare your application to " + college.name;
    applicationPreparationForm.reset();
    applicationPreparationResult.hidden = true;
    applicationPreparationForm.hidden = false;
    applicationCourse.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a course area";
    applicationCourse.appendChild(placeholder);
    college.courses.forEach(function(course) {
        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;
        applicationCourse.appendChild(option);
    });

    applicationDialog.showModal();
    document.getElementById("applicantName").focus();
}

function addToShortlist(collegeId) {
    if (shortlist.includes(collegeId)) {
        shortlist = shortlist.filter(function(id) {
            return id !== collegeId;
        });
        showCompareMessage("");
    } else if (shortlist.length >= 4) {
        showCompareMessage("You can compare up to four colleges at a time. Remove one to add another.");
        return;
    } else {
        shortlist.push(collegeId);
        showCompareMessage("");
    }

    if (!saveShortlist()) {
        return;
    }
    if (collegeGrid) {
        renderColleges();
    }
    if (compareGrid) {
        renderComparison();
    }
}

function createCollegeCard(college) {
    const card = document.createElement("article");
    card.className = "college-card";

    const top = document.createElement("div");
    top.className = "college-card-top";
    const mark = document.createElement("div");
    mark.className = "college-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = college.shortName.slice(0, 2).toUpperCase();
    const type = document.createElement("span");
    type.className = "college-type";
    type.textContent = college.type;
    top.appendChild(mark);
    top.appendChild(type);
    card.appendChild(top);

    const location = document.createElement("p");
    location.className = "college-location";
    location.textContent = college.city + ", " + college.state;
    card.appendChild(location);

    const title = document.createElement("h3");
    title.textContent = college.name;
    card.appendChild(title);

    const feeBlock = document.createElement("div");
    feeBlock.className = "college-fee-block";
    const fee = document.createElement("p");
    fee.className = "college-fee";
    fee.textContent = formatFee(college.feeMin) + " – " + formatFee(college.feeMax);
    feeBlock.appendChild(fee);
    const feeCaption = document.createElement("span");
    feeCaption.className = "fee-caption";
    feeCaption.textContent = "estimated tuition per year";
    feeBlock.appendChild(feeCaption);
    card.appendChild(feeBlock);

    const tags = document.createElement("div");
    tags.className = "college-tags";
    college.courses.forEach(function(course) {
        tags.appendChild(createTag(course));
    });
    card.appendChild(tags);

    const actions = document.createElement("div");
    actions.className = "college-card-actions";
    const compareButton = document.createElement("button");
    compareButton.type = "button";
    compareButton.className = "compare-button";
    const isSelected = shortlist.includes(college.id);
    compareButton.textContent = isSelected ? "Remove from compare" : "Add to compare";
    compareButton.setAttribute("aria-pressed", String(isSelected));
    compareButton.addEventListener("click", function() {
        addToShortlist(college.id);
    });

    const prepareButton = document.createElement("button");
    prepareButton.type = "button";
    prepareButton.className = "prepare-application-button";
    prepareButton.textContent = "Prepare application";
    prepareButton.addEventListener("click", function() {
        openApplicationPreparation(college);
    });

    const websiteLink = document.createElement("a");
    websiteLink.className = "college-website-link";
    websiteLink.href = college.website;
    websiteLink.target = "_blank";
    websiteLink.rel = "noopener noreferrer";
    websiteLink.textContent = "Official site — admissions info";
    actions.appendChild(compareButton);
    actions.appendChild(prepareButton);
    actions.appendChild(websiteLink);
    card.appendChild(actions);

    return card;
}

function renderColleges() {
    const search = document.getElementById("collegeSearch").value.trim().toLowerCase();
    const state = document.getElementById("stateFilter").value;
    const course = document.getElementById("courseFilter").value;
    const maxFeeValue = document.getElementById("feeFilter").value;
    const maxFee = maxFeeValue === "" ? null : Number(maxFeeValue);
    const sort = document.getElementById("sortColleges").value;

    const matches = colleges.filter(function(college) {
        const searchable = [
            college.name,
            college.shortName,
            (college.aliases || []).join(" "),
            college.city,
            college.state,
            college.type,
            college.courses.join(" ")
        ].join(" ").toLowerCase();
        return searchable.includes(search) &&
            (!state || college.state === state) &&
            (!course || college.courses.includes(course)) &&
            (maxFee === null || college.feeMax <= maxFee);
    });

    if (sort === "fee-low") {
        matches.sort(function(a, b) { return a.feeMin - b.feeMin; });
    } else if (sort === "fee-high") {
        matches.sort(function(a, b) { return b.feeMin - a.feeMin; });
    } else if (sort === "name") {
        matches.sort(function(a, b) { return a.name.localeCompare(b.name); });
    }

    collegeGrid.replaceChildren();
    matches.forEach(function(college) {
        collegeGrid.appendChild(createCollegeCard(college));
    });
    resultsSummary.textContent = matches.length + " of " + colleges.length + " colleges";
    emptyDirectory.hidden = matches.length > 0;
}

function createComparisonRow(label, getValue) {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = label;
    row.appendChild(heading);

    shortlist.forEach(function(id) {
        const college = colleges.find(function(item) { return item.id === id; });
        const cell = document.createElement("td");
        cell.textContent = getValue(college);
        row.appendChild(cell);
    });
    return row;
}

function createFeeComparisonRow(selected) {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = "Estimated annual tuition";
    row.appendChild(heading);

    const lowestUpperEstimate = Math.min.apply(null, selected.map(function(college) {
        return college.feeMax;
    }));

    selected.forEach(function(college) {
        const cell = document.createElement("td");
        const range = document.createElement("span");
        range.textContent = formatFee(college.feeMin) + " – " + formatFee(college.feeMax);
        cell.appendChild(range);

        const comparison = document.createElement("span");
        comparison.className = college.feeMax === lowestUpperEstimate
            ? "fee-comparison-note fee-comparison-lowest"
            : "fee-comparison-note";
        comparison.textContent = college.feeMax === lowestUpperEstimate
            ? "Lowest upper estimate"
            : formatFee(college.feeMax - lowestUpperEstimate) + " above lowest upper estimate";
        cell.appendChild(comparison);
        row.appendChild(cell);
    });

    return row;
}

function renderComparison() {
    if (!compareGrid) {
        return;
    }
    compareGrid.replaceChildren();
    const selected = shortlist.map(function(id) {
        return colleges.find(function(college) { return college.id === id; });
    }).filter(Boolean);

    compareEmpty.hidden = selected.length > 0;
    compareGrid.hidden = selected.length === 0;
    if (selected.length === 0) {
        renderApplicationPlans(selected);
        return;
    }

    const header = document.createElement("tr");
    const firstCell = document.createElement("th");
    firstCell.scope = "col";
    firstCell.textContent = "Compare";
    header.appendChild(firstCell);
    selected.forEach(function(college) {
        const cell = document.createElement("th");
        cell.scope = "col";
        const name = document.createElement("span");
        name.className = "compare-college-name";
        name.textContent = college.name;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove-compare";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", "Remove " + college.name + " from comparison");
        remove.addEventListener("click", function() {
            addToShortlist(college.id);
        });
        cell.appendChild(name);
        cell.appendChild(remove);
        header.appendChild(cell);
    });
    compareGrid.appendChild(header);

    const rows = [
        ["Location", function(college) { return college.city + ", " + college.state; }],
        ["Institution type", function(college) { return college.type; }],
        ["Course areas", function(college) { return college.courses.join(", "); }]
    ];

    rows.forEach(function(rowData) {
        compareGrid.appendChild(createComparisonRow(rowData[0], rowData[1]));
    });
    compareGrid.appendChild(createFeeComparisonRow(selected));
    compareGrid.appendChild(createComparisonRow("Donation information", function() {
        return "Not listed here — confirm directly with the college.";
    }));

    const websiteRow = document.createElement("tr");
    const websiteHeading = document.createElement("th");
    websiteHeading.scope = "row";
    websiteHeading.textContent = "Official website";
    websiteRow.appendChild(websiteHeading);
    selected.forEach(function(college) {
        const cell = document.createElement("td");
        const link = document.createElement("a");
        link.href = college.website;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Admissions info";
        cell.appendChild(link);
        websiteRow.appendChild(cell);
    });
    compareGrid.appendChild(websiteRow);
    renderApplicationPlans(selected);
}

function renderApplicationPlans(selected) {
    if (!applicationPlans) {
        return;
    }
    applicationPlans.replaceChildren();

    selected.forEach(function(college) {
        const card = document.createElement("article");
        card.className = "application-plan-card";
        const title = document.createElement("h3");
        title.textContent = college.name;
        card.appendChild(title);

        const websiteLink = document.createElement("a");
        websiteLink.className = "primary-link";
        websiteLink.href = college.website;
        websiteLink.target = "_blank";
        websiteLink.rel = "noopener noreferrer";
        websiteLink.textContent = "Open official site";
        card.appendChild(websiteLink);

        const instructions = document.createElement("p");
        instructions.className = "application-plan-note";
        instructions.textContent = "Find this college's admissions page to confirm current requirements and apply.";
        card.appendChild(instructions);

        const list = document.createElement("div");
        list.className = "application-checklist";
        const savedSteps = Array.isArray(checklistState[college.id])
            ? checklistState[college.id]
            : [];
        applicationSteps.forEach(function(step, index) {
            const label = document.createElement("label");
            label.className = "checklist-item";
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = savedSteps.includes(index);
            checkbox.addEventListener("change", function() {
                const previousSteps = Array.isArray(checklistState[college.id])
                    ? checklistState[college.id].slice()
                    : [];
                const nextSteps = checkbox.checked
                    ? previousSteps.concat(index)
                    : previousSteps.filter(function(savedIndex) {
                        return savedIndex !== index;
                    });
                checklistState[college.id] = nextSteps;
                if (!saveChecklistState()) {
                    checkbox.checked = !checkbox.checked;
                    checklistState[college.id] = previousSteps;
                }
            });
            const text = document.createElement("span");
            text.textContent = step;
            label.appendChild(checkbox);
            label.appendChild(text);
            list.appendChild(label);
        });
        card.appendChild(list);
        applicationPlans.appendChild(card);
    });
}

function populateStateOptions() {
    const stateFilter = document.getElementById("stateFilter");
    if (!stateFilter) {
        return;
    }
    const states = Array.from(new Set(colleges.map(function(college) {
        return college.state;
    }))).sort();
    states.forEach(function(state) {
        const option = document.createElement("option");
        option.value = state;
        option.textContent = state;
        stateFilter.appendChild(option);
    });
}

updateShortlistCount();

if (collegeGrid) {
    populateStateOptions();
    ["collegeSearch", "stateFilter", "courseFilter", "feeFilter", "sortColleges"]
        .forEach(function(id) {
            document.getElementById(id).addEventListener(
                id === "collegeSearch" ? "input" : "change",
                renderColleges
            );
        });
    document.getElementById("clearFilters").addEventListener("click", function() {
        document.getElementById("collegeSearch").value = "";
        document.getElementById("stateFilter").value = "";
        document.getElementById("courseFilter").value = "";
        document.getElementById("feeFilter").value = "";
        document.getElementById("sortColleges").value = "relevance";
        renderColleges();
    });
    renderColleges();
}

if (applicationPreparationForm) {
    applicationPreparationForm.addEventListener("submit", function(event) {
        event.preventDefault();
        if (!preparedApplicationCollege) {
            return;
        }

        document.getElementById("applicationPreviewCollege").textContent =
            preparedApplicationCollege.name;
        document.getElementById("applicationPreviewName").textContent =
            document.getElementById("applicantName").value.trim();
        document.getElementById("applicationPreviewEmail").textContent =
            document.getElementById("applicantEmail").value.trim();
        document.getElementById("applicationPreviewPhone").textContent =
            document.getElementById("applicantPhone").value.trim() || "Not provided";
        document.getElementById("applicationPreviewCourse").textContent = applicationCourse.value;
        document.getElementById("applicationContinueLink").href =
            preparedApplicationCollege.website;

        applicationPreparationForm.hidden = true;
        applicationPreparationResult.hidden = false;
        document.getElementById("applicationPreviewTitle").focus();
    });

    document.getElementById("closeApplicationDialog").addEventListener("click", function() {
        applicationDialog.close();
    });

    document.getElementById("editApplicationDetails").addEventListener("click", function() {
        applicationPreparationResult.hidden = true;
        applicationPreparationForm.hidden = false;
        document.getElementById("applicantName").focus();
    });
}

if (compareGrid) {
    renderComparison();
    document.getElementById("clearShortlist").addEventListener("click", function() {
        shortlist = [];
        if (saveShortlist()) {
            showCompareMessage("Your comparison list has been cleared.");
            renderComparison();
        }
    });
}
