document.addEventListener("DOMContentLoaded", () => {
    const galleryImage = document.getElementById("galleryImage");
    const galleryVideo = document.getElementById("galleryVideo");
    const previousButton = document.getElementById("previousMedia");
    const nextButton = document.getElementById("nextMedia");
    const mediaCounter = document.getElementById("mediaCounter");

    let mediaItems = [];
    let currentMedia = 0;
    let galleryTimer;

    async function loadMedia() {
        try {
            const response = await fetch("./media.json");

            if (!response.ok) {
                throw new Error("Could not load media.json: " + response.status);
            }

            const data = await response.json();
            mediaItems = data.media || [];

            console.log("Media loaded successfully:", mediaItems);

            if (mediaItems.length > 0) {
                displayMedia(0);
                startGalleryRotation();
            } else {
                console.warn("No media found in media.json.");
            }

        } catch (error) {
            console.error("Gallery loading error:", error);
        }
    }

    function displayMedia(index) {
        if (mediaItems.length === 0) return;

        currentMedia = (index + mediaItems.length) % mediaItems.length;

        const item = mediaItems[currentMedia];

        // Stop and reset the current video
        if (galleryVideo) {
            galleryVideo.pause();
            galleryVideo.removeAttribute("src");

            const videoSource = galleryVideo.querySelector("source");

            if (videoSource) {
                videoSource.removeAttribute("src");
            }

            galleryVideo.load();
        }

        if (item.type === "image") {

            if (galleryImage) {
                galleryImage.src = item.src;
                galleryImage.alt = item.description || "Warhound media";
                galleryImage.hidden = false;
            }

            if (galleryVideo) {
                galleryVideo.hidden = true;
            }

        } else if (item.type === "video") {

            if (galleryImage) {
                galleryImage.hidden = true;
            }

            if (galleryVideo) {
                galleryVideo.hidden = false;

                const videoSource = galleryVideo.querySelector("source");

                if (videoSource) {
                    videoSource.src = item.src;
                } else {
                    galleryVideo.src = item.src;
                }

                galleryVideo.load();
            }
        }

        if (mediaCounter) {
            mediaCounter.textContent =
                `${currentMedia + 1} / ${mediaItems.length}`;
        }
    }

    function nextMedia() {
        displayMedia(currentMedia + 1);
    }

    function previousMedia() {
        displayMedia(currentMedia - 1);
    }

    function startGalleryRotation() {
        clearInterval(galleryTimer);

        galleryTimer = setInterval(() => {
            if (galleryVideo && !galleryVideo.paused) {
                return;
            }

            nextMedia();

        }, 8000);
    }

    if (nextButton) {
        nextButton.addEventListener("click", () => {
            nextMedia();
            startGalleryRotation();
        });
    }

    if (previousButton) {
        previousButton.addEventListener("click", () => {
            previousMedia();
            startGalleryRotation();
        });
    }

    if (galleryVideo) {
        galleryVideo.addEventListener("ended", () => {
            nextMedia();
        });
    }

    loadMedia();

    const calendarMonth = document.getElementById("calendarMonth");
    const calendarDays = document.getElementById("calendarDays");
    const previousMonth = document.getElementById("previousMonth");
    const nextMonth = document.getElementById("nextMonth");

    if (calendarMonth && calendarDays) {

        let displayedDate = new Date();
        displayedDate.setDate(1);

        function renderCalendar() {

            const year = displayedDate.getFullYear();
            const month = displayedDate.getMonth();

            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            const today = new Date();

            calendarMonth.textContent = displayedDate.toLocaleDateString(
                "en-US",
                {
                    month: "long",
                    year: "numeric"
                }
            );

            calendarDays.innerHTML = "";

            for (let i = 0; i < firstDay; i++) {
                const emptyDay = document.createElement("div");
                emptyDay.className = "calendar-day empty";
                calendarDays.appendChild(emptyDay);
            }

            for (let day = 1; day <= daysInMonth; day++) {

                const date = new Date(year, month, day);
                const weekday = date.getDay();
                const isOperationDay =
                    weekday === 5 || weekday === 6;

                const isToday =
                    day === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear();

                const dayElement = document.createElement("div");
                dayElement.className = "calendar-day";

                if (isOperationDay) {
                    dayElement.classList.add("operation-day");
                }

                if (isToday) {
                    dayElement.classList.add("today");
                }

                const dayNumber = document.createElement("span");
                dayNumber.className = "day-number";
                dayNumber.textContent = day;

                dayElement.appendChild(dayNumber);

                if (isOperationDay) {
                    const label = document.createElement("span");
                    label.className = "operation-label";
                    label.textContent = "OP DAY";

                    dayElement.appendChild(label);
                }

                calendarDays.appendChild(dayElement);
            }
        }

        if (previousMonth) {
            previousMonth.addEventListener("click", () => {
                displayedDate.setMonth(displayedDate.getMonth() - 1);
                renderCalendar();
            });
        }

        if (nextMonth) {
            nextMonth.addEventListener("click", () => {
                displayedDate.setMonth(displayedDate.getMonth() + 1);
                renderCalendar();
            });
        }

        renderCalendar();
    }

    const menuButton = document.getElementById("menuToggle");
    const navigation = document.querySelector(".sidebar nav");

    if (menuButton && navigation) {

        menuButton.addEventListener("click", () => {

            navigation.classList.toggle("show");

            const isOpen = navigation.classList.contains("show");

            menuButton.setAttribute("aria-expanded", isOpen);
        });

        navigation.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {
                navigation.classList.remove("show");
                menuButton.setAttribute("aria-expanded", "false");
            });

        });
    }


    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".sidebar nav a").forEach(link => {

        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }

    });

    document.querySelectorAll(".faq-question").forEach(question => {

        question.addEventListener("click", () => {

            const answer = question.nextElementSibling;

            if (!answer) return;

            const isOpen = answer.classList.toggle("show");

            question.setAttribute("aria-expanded", isOpen);

        });

    });

    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    document.querySelectorAll("[data-year]").forEach(element => {
        element.textContent = new Date().getFullYear();
    });

    const topButton = document.getElementById("topButton");

    if (topButton) {

        window.addEventListener("scroll", () => {
            topButton.hidden = window.scrollY < 300;
        });

        topButton.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });
    }

});