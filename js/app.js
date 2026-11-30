let CONFIG = {};
const app = document.getElementById("app");

    function isMobileDevice() {
      const ua = navigator.userAgent || "";
      const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
      return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua) || isIPadOS;
    }

    function getManagerCode() {
      const pathname = window.location.pathname;
      if (!pathname.startsWith(CONFIG.basePath)) return null;
      if (window.location.search !== "" || window.location.hash !== "") return null;

      const segment = pathname.slice(CONFIG.basePath.length);
      if (!segment || segment.includes("/") || segment.includes("\\")) return null;

      try {
        const decoded = decodeURIComponent(segment);
        if (!decoded || decoded.includes("/") || decoded.includes("\\")) return null;
        return decoded;
      } catch (_) {
        return null;
      }
    }

    function showMessage(code, title, description) {
      app.innerHTML = `<section class="screen-message"><div class="message-inner"><div class="message-mark" aria-hidden="true">!</div><div class="error-code">${code}</div><h2></h2><p></p></div></section>`;
      app.querySelector("h2").textContent = title;
      app.querySelector("p").textContent = description;
    }

    async function copyToClipboard(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      Object.assign(textarea.style, { position: "fixed", opacity: "0", pointerEvents: "none", left: "-9999px" });
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      let copied = false;
      try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
      textarea.remove();
      return copied;
    }

    function setCopyStatus(success, manual = false) {
      const badge = document.getElementById("copyStatus");
      if (!badge) return;
      badge.textContent = success ? "클립보드 복사됨" : (manual ? "버튼 클릭 시 복사" : "자동 복사 대기중");
      badge.style.color = success ? "#6ee7b7" : "#fca5a5";
      badge.style.borderColor = success ? "rgba(110, 231, 183, 0.35)" : "rgba(229, 72, 77, 0.34)";
      badge.style.backgroundColor = success ? "rgba(16, 185, 129, 0.12)" : "rgba(229, 72, 77, 0.12)";
    }

    function getYoutubeEmbedUrl(videoId) {
      const cleanId = String(videoId || "").trim();
      if (!cleanId) return "";
      const params = new URLSearchParams({
        rel: "0",
        playsinline: "1",
        modestbranding: "1"
      });
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanId)}?${params.toString()}`;
    }

    function getValidVideos() {
      if (!Array.isArray(CONFIG.youtubeVideos)) return [];
      return CONFIG.youtubeVideos
        .map((item, idx) => ({
          title: item && item.title ? String(item.title) : `영상 ${idx + 1}`,
          videoId: item && item.videoId ? String(item.videoId).trim() : ""
        }))
        .filter(item => item.videoId.length > 0);
    }

    function renderPage(managerCode) {
      const videos = getValidVideos();
      const refVideosHtml = videos.length > 0 ? `
        <aside class="ref-videos-section" aria-label="참고 동영상">
          <div class="ref-heading">
            <div class="ref-title"><small>03</small>참고 동영상</div>
            <div class="ref-note">총 ${videos.length}개</div>
          </div>
          <div class="video-list" id="videoList">
            ${videos.map((v, index) => `
              <div class="video-item" data-video-index="${index}">
                <div class="video-title"></div>
                <div class="video-frame-wrap">
                  <iframe
                    src="${getYoutubeEmbedUrl(v.videoId)}"
                    title="HUNTER2 참고 동영상"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                    loading="lazy"></iframe>
                </div>
              </div>
            `).join("")}
          </div>
        </aside>` : "";

      app.innerHTML = `
        <div class="page">
          <div class="topbar">
            <span class="signal"><i></i>Secure channel online</span>
            <span class="version">${CONFIG.versionName} (${CONFIG.versionCode})</span>
          </div>

          <header class="hero">
            <div class="hero-ring">
              <img class="logo" id="brandLogo" alt="HUNTER2 로고">
              <div class="logo-fallback" id="logoFallback">HUNTER2</div>
            </div>
            <div class="brand-caption">
              <h1 class="brand-name">HUNTER2</h1>
              <div class="section-kicker">공식 앱 설치 및 담당자 코드 안내</div>
            </div>
          </header>

          <section class="content" aria-label="앱 설치">
            <article class="code-card">
              <div class="card-heading">
                <div class="card-title"><small>01</small>담당자 코드</div>
                <span class="status" id="copyStatus">자동 복사 대기중</span>
              </div>
              <div class="code-row">
                <div class="code-value" id="managerCode"></div>
                <button class="copy-btn" id="copyButton" type="button">복사</button>
              </div>
            </article>

            <button class="download-btn" id="downloadButton" type="button">
              <span class="download-icon-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 4v11m0 0 4.5-4.5M12 15 7.5 10.5M4.5 17.5v1.5A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-1.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span>HUNTER2 앱 다운로드 (APK)</span>
            </button>

            <p class="hint">
              <span class="hint-line hint-primary">코드는 자동복사됩니다.</span>
              <span class="hint-line hint-secondary">설치가 차단되면 브라우저의 앱 설치 권한을 허용해 주세요.</span>
            </p>

            <aside class="install-guide" aria-label="설치 안내">
              <div class="guide-heading">
                <div class="guide-title"><small>02</small>설치 안내</div>
                <div class="guide-note">3단계로 간단 설치</div>
              </div>
              <div class="guide-steps">
                <div class="guide-step">
                  <div class="step-number">01</div>
                  <div class="step-title">코드 확인</div>
                  <div class="step-copy">담당자 코드를 확인합니다.</div>
                </div>
                <div class="guide-step">
                  <div class="step-number">02</div>
                  <div class="step-title">앱 다운로드</div>
                  <div class="step-copy">위의 다운로드 버튼을 누릅니다.</div>
                </div>
                <div class="guide-step">
                  <div class="step-number">03</div>
                  <div class="step-title">설치 허용</div>
                  <div class="step-copy">브라우저 안내에 따라 설치합니다.</div>
                </div>
              </div>
            </aside>
            ${refVideosHtml}
          </section>
        </div>`;

      const logo = document.getElementById("brandLogo");
      const fallback = document.getElementById("logoFallback");
      logo.src = CONFIG.logoImageUrl;
      logo.addEventListener("error", () => { logo.style.display = "none"; fallback.style.display = "grid"; });
      document.getElementById("managerCode").textContent = managerCode;

      if (videos.length > 0) {
        const items = Array.from(document.querySelectorAll("#videoList .video-item"));
        items.forEach((el, idx) => {
          el.querySelector(".video-title").textContent = videos[idx].title;
        });
      }

      document.getElementById("copyButton").addEventListener("click", async () => {
        const success = await copyToClipboard(managerCode);
        setCopyStatus(success, true);
      });

      document.getElementById("downloadButton").addEventListener("click", async () => {
        const success = await copyToClipboard(managerCode);
        setCopyStatus(success, true);
        const link = document.createElement("a");
        link.href = CONFIG.apkDownloadUrl;
        link.download = "hunter2.apk";
        link.rel = "noopener";
        document.body.appendChild(link);
        link.click();
        link.remove();
      });

      copyToClipboard(managerCode).then(success => setCopyStatus(success, false));
    }

    async function loadConfig() {
      const response = await fetch("/hunter2/config.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`config.json 로드 실패: ${response.status}`);
      CONFIG = await response.json();
    }

    async function initialize() {
      try {
        await loadConfig();

        const managerCode = getManagerCode();
        if (managerCode === null) {
          showMessage("404 ERROR", "404 - 페이지를 찾을 수 없습니다.", "담당자 코드가 포함된 올바른 설치 주소로 다시 접속해 주세요.");
          return;
        }

        if (!isMobileDevice()) {
          showMessage("MOBILE ONLY", "모바일 전용 페이지입니다.", "HUNTER2 설치 페이지는 스마트폰 또는 태블릿에서 접속해 주세요.");
          return;
        }

        renderPage(managerCode);
      } catch (error) {
        console.error(error);
        showMessage("CONFIG ERROR", "설정 파일을 불러오지 못했습니다.", "잠시 후 다시 접속해 주세요.");
      }
    }

    initialize();
