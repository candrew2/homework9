$(document).ready(function() {
	console.log("jQuery ready!");

	// ----------------------------
	// Skills Management 
	// ----------------------------
	let skills = [];

	// Ensure "Added Skills" card exists at the end of Skills section
	function ensureAddedSkillsCard() {
		if (!$("#addedSkillsCard").length) {
			const addedSkillsHTML = `
				<div class="col-md-4">
					<div class="card h-100 text-center shadow border-0 bg-info bg-gradient text-dark" id="addedSkillsCard">
						<div class="card-body">
							<h5 class="card-title fw-bold">Added Skills</h5>
							<ul id="skillList" class="list-unstyled mb-0"></ul>
						</div>
					</div>
				</div>`;
			$("#skills .row.g-4").append(addedSkillsHTML);
		}
	}

	ensureAddedSkillsCard();
	const $skillList = $("#skillList");

	// Render all added skills dynamically
	function renderSkills(list = skills) {
		ensureAddedSkillsCard();
		$skillList.empty();

		if (list.length === 0) {
			$skillList.append("<li class='text-muted'>No skills added yet.</li>");
			return;
		}

		list.forEach(skill => {
			const $li = $(`
				<li class="skill-item my-1">
					<span class="editable-skill">${skill}</span>
					<button class="btn btn-sm btn-danger ms-2 delete-skill">Delete</button>
				</li>
			`);
			$skillList.append($li.hide().fadeIn(200));
		});
	}

	// Handle Add Skill button click
	$("#addSkillBtn").off("click").on("click", function() {
		const newSkill = $("#newSkillInput").val().trim();
		if (!newSkill) return;
		if (skills.includes(newSkill)) return;

		skills.push(newSkill);
		renderSkills();
		$("#newSkillInput").val("");
	});

	// Inline edit for static & dynamic skills
	$(document).off("click", ".editable-skill").on("click", ".editable-skill", function() {
		const $span = $(this);
		if ($span.find("input").length > 0) return; // prevent double edit fields

		const oldValue = $span.text().trim();
		const $input = $(`<input type="text" class="form-control d-inline w-auto" value="${oldValue}">`);
		$span.replaceWith($input);
		$input.focus();

		// Save on blur or Enter
		$input.on("blur keydown", function(e) {
			if (e.type === "blur" || e.key === "Enter") {
				const newValue = $input.val().trim() || oldValue;
				const $newSpan = $(`<span class="editable-skill">${newValue}</span>`);
				$input.replaceWith($newSpan);

				// Update skills array if it’s dynamic
				const index = skills.indexOf(oldValue);
				if (index > -1) {
					skills[index] = newValue;
				}
			}
		});
	});

	// Delete dynamic skill
	$(document).off("click", ".delete-skill").on("click", ".delete-skill", function() {
		const skillToRemove = $(this).siblings(".editable-skill").text();
		skills = skills.filter(skill => skill !== skillToRemove);
		$(this).parent().slideUp(200, function() {
			renderSkills();
		});
	});

	// Keyboard shortcuts for add-skill input
	$("#newSkillInput").off("keydown").on("keydown", function(e) {
		if (e.key === "Enter") $("#addSkillBtn").click();
		if (e.key === "Escape") $(this).val("");
	});

	// Add search bar if missing
	if (!$("#skillSearch").length) {
		$("<input>", {
			id: "skillSearch",
			placeholder: "Search skills...",
			class: "form-control w-50 mx-auto my-3"
		}).insertBefore("#skills .row.g-4");
	}

	// Search across all skills (static + dynamic)
	$("#skillSearch").off("input").on("input", function() {
		const searchValue = $(this).val().toLowerCase();

		if (searchValue === "") {
			$("#skills li").show();
			return;
		}

		let foundMatch = false;

		$("#skills li").each(function() {
			const text = $(this).text().toLowerCase();
			if (text.includes(searchValue)) {
				$(this).show();
				foundMatch = true;
			} else {
				$(this).hide();
			}
		});

		if (!foundMatch) {
			$skillList.html("<li class='text-muted'>No skills found.</li>");
		}
	});

	// ----------------------------
	// Dynamic navigation
	// ----------------------------
	const menuItems = ["Skills", "Projects", "Education"];
	const $navList = $(".navbar-nav");
	if ($navList.children().length === 0) {
		menuItems.forEach(item => {
			const $link = $(`
				<li class="nav-item">
					<a class="nav-link" href="#${item.toLowerCase()}">${item}</a>
				</li>
			`);
			$navList.append($link);
		});
	}

	// Smooth scrolling
	$(document).on("click", ".nav-link", function(e) {
		e.preventDefault();
		const target = $(this).attr("href");
		if ($(target).length) {
			$("html, body").animate({ scrollTop: $(target).offset().top - 80 }, 700);
		}
	});

	// ----------------------------
	// Projects and sorting
	// ----------------------------
	const projects = [
		{
			title: "Project One",
			description: "Something about the project",
			deadline: new Date("2024-12-14"),
			imageURL: "https://via.placeholder.com/300x200?text=Project+1"
		},
		{
			title: "Project Two",
			description: "Another example project",
			deadline: new Date("2025-03-15"),
			imageURL: "https://via.placeholder.com/300x200?text=Project+2"
		},
		{
			title: "Project Three",
			description: "A third one for good measure",
			deadline: new Date("2024-10-01"),
			imageURL: "https://via.placeholder.com/300x200?text=Project+3"
		}
	];

	// Create project container with spacing
	if (!$("#projectContainer").length) {
		$("#projects").append("<div id='projectContainer' class='row gy-5 gx-4 my-4'></div>");
	}
	const $projectContainer = $("#projectContainer");

	function renderProjects() {
		$projectContainer.empty();
		projects.forEach(p => {
			const $card = $(`
				<div class="col-md-4">
					<div class="card shadow h-100 border-0">
						<img src="${p.imageURL}" class="card-img-top" alt="${p.title}">
						<div class="card-body text-center">
							<h5 class="fw-bold">${p.title}</h5>
							<p>${p.description}</p>
							<p class="text-muted">Deadline: ${p.deadline.toLocaleDateString()}</p>
						</div>
					</div>
				</div>
			`);
			$projectContainer.append($card.hide().fadeIn(300));
		});
	}

	renderProjects();

	// Add sort button once
	if (!$("#sortProjectsBtn").length) {
		const $sortBtn = $('<button id="sortProjectsBtn" class="btn btn-primary mt-3">Sort by Deadline</button>');
		$("#projects").append($sortBtn);

		$sortBtn.on("click", function() {
			projects.sort((a, b) => a.deadline - b.deadline);
			renderProjects();
		});
	}

	// ----------------------------
	// Theme toggle
	// ----------------------------
	$("#themeToggleBtn").off("click").on("click", function() {
		$("body").toggleClass("dark-mode");
	});

	$("#greetingMessage").text("Hello, my name is Conner Andrews! Welcome to my portfolio!");
});
