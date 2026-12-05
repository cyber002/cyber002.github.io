'use strict';

// Service definitions with codec requirements
const services = [
	{ name: 'Bilibili', icon: 'bilibili', url: 'https://www.bilibili.com/', action: 'select', requiresCodec: true },
	{ name: 'Age动漫', icon: 'age', url: 'https://www.agedm.io/', action: 'select', requiresCodec: true },
	{ name: 'Omofun动漫', icon: 'omofun', url: 'https://www.acgbibi.com/', action: 'select', requiresCodec: true },
	{ name: 'cnflix影视', icon: 'cnflix', url: 'https://www.cnflix.tv/', action: 'select', requiresCodec: true },
	{ name: '可可影视', icon: 'keke', url: 'https://www.keke1.app/', action: 'select', requiresCodec: true },
    { name: '量子资源站', icon: 'liangzi', url: 'https://lzizy.net/', action: 'select', requiresCodec: true },
	{ name: '抖音', icon: 'tiktok', url: 'https://www.douyin.com/', action: 'select', requiresCodec: true },
	{ name: '虎牙', icon: 'huya', url: 'https://www.huya.com/', action: 'select', requiresCodec: true },
	{ name: '斗鱼', icon: 'douyu', url: 'https://www.douyu.com/', action: 'select', requiresCodec: true },
	{ name: '麦田影院', icon: 'maitian', url: 'https://www.mtyy3.com/', action: 'select', requiresCodec: true },
	{ name: '爱电影', icon: 'aidianying', url: 'https://kuhh4jo.com/', action: 'select', requiresCodec: true },
	{ name: 'YouTube', icon: 'youtube', url: 'https://youtube.com/', action: 'select', requiresCodec: false },
	{ name: 'Twitch', icon: 'twitch', url: 'https://www.twitch.tv/', action: 'select', requiresCodec: true },
	{ name: 'Archive', icon: 'archive', url: 'https://archive.org/details/movies', action: 'select', requiresCodec: true },
];

// Codec support detection
let hasCodecSupport = false;

function checkCodecSupport() {
	return new Promise((resolve) => {
		const video = document.createElement('video');
		const support = video.canPlayType('video/mp4; codecs="avc1.42E01E"') === "probably";
		hasCodecSupport = support;
		resolve({ hasCodecSupport: support });
	});
}

// Initialize service grid
async function initializeServices() {
	const grid = document.getElementById('services-grid');
	const codecCheck = await checkCodecSupport();

	services.forEach(service => {
		const card = document.createElement('div');
		card.className = 'service-card';
		card.dataset.href = service.url;
		card.dataset.action = service.action;
		card.dataset.serviceName = service.name;

		const isDisabled = service.requiresCodec && !codecCheck.hasCodecSupport;

		if (isDisabled) {
			card.classList.add('service-disabled');
			card.addEventListener('click', (e) => {
				e.preventDefault();
				showCodecPopup(service.name);
			});
		} else {
			card.addEventListener('click', () => selectService(card));
			card.addEventListener('mouseenter', hoverService);
		}

		card.innerHTML = `
			<div class="service-card-inner">
				<div class="service-icon logo-${service.icon}"></div>
				<div class="service-name">${service.name}</div>
				${isDisabled ? '<div class="disabled-overlay">Codec Required</div>' : ''}
			</div>
		`;

		grid.appendChild(card);
	});
}

function showCodecPopup(serviceName) {
	const popup = document.getElementById('codec-popup');
	const serviceNameElement = document.getElementById('service-name-popup');

	serviceNameElement.textContent = serviceName;
	popup.classList.remove('hidden');
	document.body.style.overflow = 'hidden';
}

function closeCodecPopup() {
	const popup = document.getElementById('codec-popup');
	popup.classList.add('hidden');
	document.body.style.overflow = '';
}

function openCodecInstructions() {
	const url = 'https://www.solsticegamestudios.com/fixmedia/';

	if (typeof gmod !== 'undefined' && gmod.openUrl) {
		gmod.openUrl(url);
	} else {
		window.open(url, '_blank');
	}
	closeCodecPopup();
}

function selectService(elem) {
	if (elem.classList.contains('service-disabled')) {
		return;
	}

	playUISound(true);

	const href = elem.dataset.href;
	const action = elem.dataset.action;

	if (action === 'open') {
		openService(elem);
	} else {
		window.location.href = href;
	}
}

function openService(elem) {
	const href = elem.dataset.href;
	if (typeof gmod !== 'undefined' && gmod.openUrl) {
		gmod.openUrl(href);
	} else {
		window.open(href, '_blank');
	}
}

function requestUrl() {
	const elem = document.getElementById('urlinput');
	const url = elem.value.trim();
	const statusIndicator = document.getElementById('status-indicator');
	const statusText = document.getElementById('status-text');
	const submitBtn = document.getElementById('submit-btn');

	if (url.length === 0) return;

	statusIndicator.classList.remove('hidden');
	statusText.textContent = 'Request sent!';
	submitBtn.disabled = true;

	setTimeout(() => {
		statusIndicator.classList.add('hidden');
		submitBtn.disabled = false;
	}, 2000);

	if (typeof gmod !== 'undefined' && gmod.requestUrl) {
		gmod.requestUrl(url);
	}
}

function onUrlKeyDown(event) {
	const key = event.keyCode || event.which;
	if (key === 13) {
		requestUrl();
	}
}

function playUISound(click) {
	if (typeof gmod !== 'undefined' && gmod.clickSound) {
		gmod.clickSound(click);
	}
}

function hoverService() {
	playUISound(false);
}

function initializeUrlInput() {
	const urlInput = document.getElementById('urlinput');
	if (urlInput) {
		urlInput.addEventListener('keydown', onUrlKeyDown);
	}
}

function initializeAutoInput() {
	const urlInput = document.getElementById('urlinput');
	if (!urlInput) return;

	// Focus input on keypress
	document.addEventListener('keydown', (event) => {
		if (document.activeElement === urlInput ||
			event.ctrlKey || event.metaKey || event.altKey ||
			event.key === 'Tab' || event.key === 'Escape') {
			return;
		}

		urlInput.focus();
	});
}

function isValidURL(string) {
	try {
		new URL(string);
		return true;
	} catch {
		return /^https?:\/\//.test(string) ||
			   /^www\./.test(string) ||
			   string.includes('.') && string.length > 5;
	}
}

document.addEventListener('DOMContentLoaded', () => {
	initializeServices();
	initializeUrlInput();
	initializeAutoInput();
});

// Global function exports
window.requestUrl = requestUrl;
window.selectService = selectService;
window.openService = openService;
window.hoverService = hoverService;
