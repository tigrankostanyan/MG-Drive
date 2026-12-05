window.deferredPwaPrompt = null;
window.addEventListener("beforeinstallprompt", (event) => {
	event.preventDefault();
	window.deferredPwaPrompt = event;
	window.dispatchEvent(new Event("pwa-prompt-ready"));
});
