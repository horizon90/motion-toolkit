const supportsHover = window.matchMedia(
	'(hover: hover) and (pointer: fine)',
).matches;

function initTemplateLinks() {
	for (const link of document.querySelectorAll('.work-gallery__template-link')) {
		link.addEventListener('click', (event) => {
			event.preventDefault();
			if (link.dataset.downloadPending === 'true') return;

			link.dataset.downloadPending = 'true';
			link.setAttribute('aria-disabled', 'true');

			if (link.dataset.apolloForm) {
				window.open(link.dataset.apolloForm, '_blank', 'noopener,noreferrer');
			}

			const label = link.querySelector('strong');
			const originalLabel = label?.innerHTML;
			let remainingSeconds = 5;
			const updateLabel = () => {
				if (label) label.textContent = `Continuing in ${remainingSeconds}s...`;
			};
			updateLabel();

			const countdown = window.setInterval(() => {
				remainingSeconds -= 1;
				if (remainingSeconds > 0) {
					updateLabel();
					return;
				}

				window.clearInterval(countdown);
				if (label && originalLabel) label.innerHTML = originalLabel;
				link.removeAttribute('aria-disabled');
				link.dataset.downloadPending = 'false';
				window.location.assign(link.href);
			}, 1000);
		});
	}
}

function playVideo(video) {
	const playback = video.play();
	playback?.catch((error) => {
		if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
			console.error('Unable to play gallery video.', error);
		}
	});
}

function pauseVideo(video) {
	video.pause();
	video.currentTime = 0;
}

function initVideo(video) {
	const figure = video.closest('.work-gallery__item');
	const fullscreenButton = figure?.querySelector(
		'.work-gallery__fullscreen',
	);

	video.addEventListener('loadedmetadata', () => {
		video.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
	});

	if (supportsHover && figure) {
		figure.addEventListener('mouseenter', () => playVideo(video));
		figure.addEventListener('mouseleave', () => pauseVideo(video));
	} else {
		video.addEventListener('click', () => {
			video.paused ? playVideo(video) : pauseVideo(video);
		});
		video.addEventListener('keydown', (event) => {
			if (event.code !== 'Space' && event.code !== 'Enter') return;
			event.preventDefault();
			video.paused ? playVideo(video) : pauseVideo(video);
		});
	}

	bindFullscreen(fullscreenButton, video, 'video');
}

function bindFullscreen(button, media, kind) {
	if (!button) return;

	button.addEventListener('click', () => {
		if (media.requestFullscreen) {
			media.requestFullscreen().catch((error) => {
				console.error(`Unable to open gallery ${kind} in full screen.`, error);
			});
		} else if (kind === 'video' && media.webkitEnterFullscreen) {
			media.webkitEnterFullscreen();
		}
	});
}

function initGallery() {
	initTemplateLinks();
	for (const video of document.querySelectorAll(
		'.work-gallery__item video',
	)) {
		initVideo(video);
	}
	for (const image of document.querySelectorAll('.work-gallery__item img')) {
		const button = image
			.closest('.work-gallery__item')
			?.querySelector('.work-gallery__fullscreen');
		bindFullscreen(button, image, 'image');
	}
}

initGallery();
