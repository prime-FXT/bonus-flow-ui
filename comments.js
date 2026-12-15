(function initCommentsWidget() {
    const AVATAR_IMAGES = [
        "images/1.png", "images/2.png", "images/3.png", "images/4.png", "images/5.png",
        "images/6.png", "images/7.png", "images/8.png", "images/9.png", "images/10.png",
        "images/11.png", "images/12.png", "images/13.png", "images/14.png", "images/15.png"
    ];

    const NAMES = [
        "Sipho Dlamini", "Thandiwe Nkosi", "Pieter van der Merwe", "Lerato Mokoena", "Zanele Khumalo",
        "Bongani Zulu", "Annelize Botha", "Kagiso Molefe", "Nomvula Ndlovu", "Ruan Pretorius",
        "Ayanda Sithole", "Karabo Mahlangu", "Chantel Jacobs", "Siyabonga Mthembu", "Naledi Zwane", "Willem Coetzee"
    ];

    const COLORS = [
        "#F87171", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA", "#F472B6",
        "#38BDF8", "#FB923C", "#4ADE80", "#C084FC", "#F97316", "#2DD4BF"
    ];

    const TOP_COMMENTS = [
        "Just claimed my R5,000.00! 🔥",
        "Is this still working? I need that bonus asap",
        "Sharp sharp, thank you 👏",
        "Just registered, when will the R5,000.00 drop into my account?",
        "This is the best campaign bonus offer I've seen this year!",
        "Who else just got credited? Let me know 👀",
        "Lekker stuff! Claiming mine now",
        "Is the offer still open for people outside Joburg?",
        "Just finished the registration, fingers crossed 🤞",
        "R5,000.00 for Mzansi? Count me in!"
    ];

    const REPLIES = [
        "Same here, just got mine credited 🔥",
        "Yes it's still working, hurry before it closes!",
        "It reflected in less than 10 minutes for me",
        "I can confirm, just received the R5,000.00",
        "Do it now, slots are finishing fast",
        "I'm from Cape Town and it worked perfectly",
        "Just tagged my people, everybody should claim"
    ];

    const COMMENT_IMAGE_SLOTS = [
        "https://cdn.phototourl.com/anon/2026-12-11-06fd17d0-dddd-4e20-931c-8212edb18514.jpg",
        "https://cdn.phototourl.com/anon/2026-12-11-29a3e9b5-4e53-482e-ac06-1b6ce8e4dba5.jpg",
        "https://cdn.phototourl.com/member/2026-12-11-0f6e8ef4-f6e9-4756-8732-987b06ef775c.jpg",
        "https://cdn.phototourl.com/member/2026-12-11-1e56ecb9-5e8b-4c45-850f-e5f8d77848fa.jpg",
        "https://cdn.phototourl.com/member/2026-12-11-addac84e-6c5f-49cf-9a2f-de2117223dec.jpg",
        "https://cdn.phototourl.com/member/2026-12-11-c8d5e881-8382-4caa-b678-2848f2dbb12b.jpg"
    ];

    const INITIAL_LIKERS = NAMES.slice(0, 12).map((name, idx) => ({
        name,
        reaction: idx % 3 === 0 ? "❤️" : "👍"
    }));

    const commentsEl = document.getElementById("flcComments");
    const commentCountEl = document.getElementById("flcCommentCount");
    const typingStatusEl = document.getElementById("flcTypingStatus");

    const lightboxEl = document.getElementById("flcLightbox");
    const lightboxImgEl = document.getElementById("flcLightboxImg");
    const lightboxCloseEl = document.getElementById("flcLightboxClose");
    const lightboxMoreBtn = document.getElementById("flcLightboxMoreBtn");
    const lightboxAuthorEl = document.getElementById("flcLightboxAuthor");
    const lightboxTimeEl = document.getElementById("flcLightboxTime");
    const lightboxLikeCountEl = document.getElementById("flcLightboxLikeCount");
    const lightboxLikeBtn = document.getElementById("flcLightboxLikeBtn");
    const lightboxLikeTextEl = document.getElementById("flcLightboxLikeText");
    const lightboxCommentBtn = document.getElementById("flcLightboxCommentBtn");
    const lightboxShareBtn = document.getElementById("flcLightboxShareBtn");
    const lightboxShareTextEl = document.getElementById("flcLightboxShareText");

    const photoMenuSheetEl = document.getElementById("flcPhotoMenuSheet");
    const photoSaveBtn = document.getElementById("flcPhotoSaveBtn");
    const photoHideBtn = document.getElementById("flcPhotoHideBtn");
    const photoReportBtn = document.getElementById("flcPhotoReportBtn");

    const activityModalEl = document.getElementById("flcActivityModal");
    const activityBodyEl = document.getElementById("flcActivityBody");
    const tabLikesEl = document.getElementById("flcTabLikes");
    const tabCommentsEl = document.getElementById("flcTabComments");
    const activityCloseEl = document.getElementById("flcActivityClose");
    const likeSummaryBtn = document.getElementById("flcLikeSummaryBtn");
    const commentSummaryBtn = document.getElementById("flcCommentSummaryBtn");

    const sharePopoverEl = document.getElementById("flcSharePopover");
    const shareNativeBtn = document.getElementById("flcShareNativeBtn");
    const shareCopyBtn = document.getElementById("flcShareCopyBtn");
    const shareWhatsAppBtn = document.getElementById("flcShareWhatsAppBtn");

    let activePhotoContext = null;

    function showToastNotice(msg) {
        const n = document.getElementById("notification");
        if (!n) return;
        n.innerText = msg;
        n.style.display = "block";
        clearTimeout(showToastNotice._t);
        showToastNotice._t = setTimeout(() => {
            n.style.display = "none";
        }, 2400);
    }

    function openPhotoMenu() {
        if (!photoMenuSheetEl) return;
        photoMenuSheetEl.classList.add("open");
        if (lightboxMoreBtn) lightboxMoreBtn.setAttribute("aria-expanded", "true");
    }

    function closePhotoMenu() {
        if (!photoMenuSheetEl) return;
        photoMenuSheetEl.classList.remove("open");
        if (lightboxMoreBtn) lightboxMoreBtn.setAttribute("aria-expanded", "false");
    }

    function syncLightboxPhotoUI() {
        if (!activePhotoContext) return;
        lightboxAuthorEl.textContent = activePhotoContext.authorName || "Commenter";
        lightboxTimeEl.textContent = activePhotoContext.timeText || "Just now";
        lightboxLikeCountEl.textContent = String(activePhotoContext.likes);
        lightboxLikeBtn.classList.toggle("active", activePhotoContext.liked);
        lightboxLikeBtn.setAttribute("aria-pressed", activePhotoContext.liked ? "true" : "false");
        lightboxLikeTextEl.textContent = activePhotoContext.liked ? "Liked" : "Like";
    }

    function openLightbox(src, ctx) {
        if (!src || !lightboxEl || !lightboxImgEl) return;
        activePhotoContext = ctx || {
            src,
            authorName: "Commenter",
            timeText: "Just now",
            likes: 1,
            liked: false,
            wrapEl: null
        };
        lightboxImgEl.src = src;
        lightboxImgEl.alt = `${activePhotoContext.authorName}'s photo`;
        syncLightboxPhotoUI();
        lightboxEl.classList.add("open");
    }

    function closeLightbox() {
        closePhotoMenu();
        if (!lightboxEl || !lightboxImgEl) return;
        lightboxEl.classList.remove("open");
        lightboxImgEl.src = "";
        activePhotoContext = null;
    }

    if (lightboxCloseEl) {
        lightboxCloseEl.addEventListener("click", closeLightbox);
    }

    if (lightboxMoreBtn) {
        lightboxMoreBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (!photoMenuSheetEl) return;
            if (photoMenuSheetEl.classList.contains("open")) {
                closePhotoMenu();
            } else {
                openPhotoMenu();
            }
        });
    }

    if (lightboxLikeBtn) {
        lightboxLikeBtn.addEventListener("click", function () {
            if (!activePhotoContext) return;
            activePhotoContext.liked = !activePhotoContext.liked;
            activePhotoContext.likes += activePhotoContext.liked ? 1 : -1;
            syncLightboxPhotoUI();
        });
    }

    if (lightboxCommentBtn) {
        lightboxCommentBtn.addEventListener("click", function () {
            closeLightbox();
            const composerInput = document.getElementById("flcComposerInput");
            commentsEl.scrollTop = 0;
            if (composerInput) composerInput.focus({ preventScroll: true });
        });
    }

    if (lightboxShareBtn) {
        lightboxShareBtn.addEventListener("click", function () {
            if (!activePhotoContext) return;
            const shareUrl = activePhotoContext.src || window.location.href;
            if (navigator.share) {
                navigator.share({ title: activePhotoContext.authorName, url: shareUrl }).catch(() => {});
            } else if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(shareUrl).catch(() => {});
            }
            lightboxShareTextEl.textContent = "Shared";
            setTimeout(() => {
                lightboxShareTextEl.textContent = "Share";
            }, 1500);
        });
    }

    if (photoSaveBtn) {
        photoSaveBtn.addEventListener("click", function () {
            if (!activePhotoContext || !activePhotoContext.src) return;
            const link = document.createElement("a");
            link.href = activePhotoContext.src;
            link.download = "comment-photo.jpg";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            link.remove();
            showToastNotice("Photo saved");
            closePhotoMenu();
        });
    }

    if (photoHideBtn) {
        photoHideBtn.addEventListener("click", function () {
            if (activePhotoContext && activePhotoContext.wrapEl && activePhotoContext.wrapEl.parentNode) {
                activePhotoContext.wrapEl.remove();
            }
            showToastNotice("Photo hidden");
            closeLightbox();
        });
    }

    if (photoReportBtn) {
        photoReportBtn.addEventListener("click", function () {
            showToastNotice("Photo reported for review");
            closePhotoMenu();
        });
    }

    if (photoMenuSheetEl) {
        photoMenuSheetEl.addEventListener("click", function (e) {
            if (e.target === photoMenuSheetEl) {
                closePhotoMenu();
            }
        });
    }

    let commentCount = 0;
    const commentStore = [];
    const commentLog = [];
    let idSeq = 1;
    let userProfilePic = null;

    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const initials = name => name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

    function colorFor(name) {
        let h = 0;
        for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
        return COLORS[Math.abs(h) % COLORS.length];
    }

    function avatarIndexFor(name) {
        let h = 0;
        for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h) + 7;
        return Math.abs(h) % AVATAR_IMAGES.length;
    }

    function buildAvatar(container, name, imgPath, size) {
        container.innerHTML = "";
        container.style.width = size + "px";
        container.style.height = size + "px";

        const fallback = document.createElement("div");
        fallback.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${Math.round(size * 0.38)}px;background:${colorFor(name)};`;
        fallback.textContent = initials(name);

        const img = document.createElement("img");
        img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;";
        img.alt = name;
        img.src = imgPath;
        img.onload = () => { img.style.display = "block"; };
        img.onerror = () => { img.style.display = "none"; };

        container.appendChild(fallback);
        container.appendChild(img);
    }

    function createAvatarEl(name, size) {
        const wrap = document.createElement("div");
        wrap.style.cssText = `position:relative;width:${size}px;height:${size}px;border-radius:50%;flex-shrink:0;overflow:hidden;background:#fff;`;
        const path = (name === "You" && userProfilePic) ? userProfilePic : AVATAR_IMAGES[avatarIndexFor(name)];
        buildAvatar(wrap, name, path, size);
        return wrap;
    }

    const youAvatarEl = document.getElementById("flcYouAvatar");
    buildAvatar(youAvatarEl, "You", "images/you.jpg", 32);

    const editBadge = document.createElement("div");
    editBadge.style.cssText = "position:absolute;bottom:-2px;right:-2px;width:16px;height:16px;border-radius:50%;background:#1B74E4;border:2px solid #fff;display:flex;align-items:center;justify-content:center;pointer-events:none;";
    editBadge.innerHTML = '<svg viewBox="0 0 24 24" width="8" height="8" style="fill:#fff;"><path d="M9 3l-1.8 2H4a2 2 0 00-2 2v11a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2h-3.2L15 3H9zm3 15a5 5 0 110-10 5 5 0 010 10zm0-2a3 3 0 100-6 3 3 0 000 6z"/></svg>';
    youAvatarEl.appendChild(editBadge);

    const profilePicInput = document.getElementById("flcProfilePicInput");
    youAvatarEl.addEventListener("click", () => profilePicInput.click());
    profilePicInput.addEventListener("change", () => {
        const file = profilePicInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            userProfilePic = e.target.result;
            buildAvatar(youAvatarEl, "You", userProfilePic, 32);
            youAvatarEl.appendChild(editBadge);
        };
        reader.readAsDataURL(file);
    });

    function createCommentImage(src, authorName) {
        const wrap = document.createElement("div");
        wrap.className = "flc-comment-image";
        wrap.style.cssText = "margin-top:6px;border-radius:12px;overflow:hidden;max-width:min(260px,100%);border:1px solid #E4E6EB;";
        const img = document.createElement("img");
        img.style.cssText = "display:block;width:100%;max-height:220px;object-fit:cover;";
        img.alt = "Comment image";
        img.loading = "lazy";
        img.src = src;
        const photoState = {
            src,
            authorName: authorName || "Commenter",
            timeText: "Just now",
            likes: 1 + Math.floor(Math.random() * 14),
            liked: false,
            wrapEl: wrap
        };
        img.addEventListener("click", function (e) {
            e.stopPropagation();
            photoState.src = img.currentSrc || img.src;
            openLightbox(photoState.src, photoState);
        });
        img.onerror = () => wrap.remove();
        wrap.appendChild(img);
        return wrap;
    }

    function renderCommentCount() {
        commentCountEl.textContent = commentCount.toLocaleString();
    }

    function bumpCount() {
        commentCount += 1;
        renderCommentCount();
    }

    function makeActions(isReply, likeSeed) {
        const wrap = document.createElement("div");
        wrap.className = "flc-actions";
        wrap.style.cssText = "display:inline-flex;flex-wrap:nowrap;white-space:nowrap;gap:8px;align-items:center;margin:4px 2px 0 10px;font-size:12.5px;color:#65676B;";
        let liked = false;
        let count = likeSeed;

        const likeBtn = document.createElement("button");
        likeBtn.type = "button";
        likeBtn.textContent = "Like";
        likeBtn.style.cssText = "width:auto;height:auto;margin:0;background:none;border:none;padding:0;font-size:12.5px;font-weight:600;color:#65676B;cursor:pointer;font-family:inherit;";

        const countSpan = document.createElement("span");
        countSpan.textContent = count > 0 ? count : "";

        likeBtn.addEventListener("click", () => {
            liked = !liked;
            count += liked ? 1 : -1;
            likeBtn.style.color = liked ? "#F33E58" : "#65676B";
            countSpan.textContent = count > 0 ? count : "";
        });

        const replyBtn = document.createElement("button");
        replyBtn.type = "button";
        replyBtn.textContent = "Reply";
        replyBtn.style.cssText = "width:auto;height:auto;margin:0;background:none;border:none;padding:0;font-size:12.5px;font-weight:600;color:#65676B;cursor:pointer;font-family:inherit;";

        const time = document.createElement("span");
        time.textContent = "· Just now";

        wrap.appendChild(likeBtn);
        wrap.appendChild(countSpan);
        if (!isReply) {
            const dot = document.createElement("span");
            dot.textContent = "·";
            wrap.appendChild(dot);
            wrap.appendChild(replyBtn);
        }
        wrap.appendChild(time);
        return { wrap, replyBtn };
    }

    function createCommentRow(name, text, isReply, imageSrc) {
        const row = document.createElement("div");
        row.className = isReply ? "flc-comment-row flc-reply-row" : "flc-comment-row";
        row.style.cssText = "display:flex;gap:8px;margin:10px 0;animation:flcPop .32s cubic-bezier(.2,.9,.3,1.3);";

        const avatar = createAvatarEl(name, isReply ? 28 : 34);
        const col = document.createElement("div");
        col.className = "flc-bubble-col";
        col.style.cssText = "flex:1;min-width:0;";

        const bubble = document.createElement("div");
        bubble.style.cssText = "background:#F0F2F5;border-radius:16px;padding:8px 12px 6px;display:inline-block;max-width:100%;";

        const nameEl = document.createElement("span");
        nameEl.style.cssText = "font-weight:600;font-size:13.5px;display:block;margin-bottom:1px;";
        nameEl.textContent = name;

        const textEl = document.createElement("span");
        textEl.style.cssText = "font-size:14.5px;line-height:1.35;color:#050505;word-wrap:break-word;overflow-wrap:anywhere;";
        textEl.textContent = text;

        bubble.appendChild(nameEl);
        bubble.appendChild(textEl);
        col.appendChild(bubble);

        if (imageSrc) {
            col.appendChild(createCommentImage(imageSrc, name));
        }

        const { wrap: actions, replyBtn } = makeActions(isReply, isReply ? Math.floor(Math.random() * 6) : Math.floor(Math.random() * 30));
        col.appendChild(actions);

        let repliesEl = null;
        if (!isReply) {
            repliesEl = document.createElement("div");
            repliesEl.className = "flc-replies";
            repliesEl.style.cssText = "margin-left:14px;padding-left:12px;border-left:2px solid #E4E6EB;margin-top:6px;display:none;";
            col.appendChild(repliesEl);

            replyBtn.addEventListener("click", () => {
                if (col.querySelector(".flc-reply-composer")) return;
                repliesEl.style.display = "block";
                const rc = document.createElement("div");
                rc.className = "flc-reply-composer";
                rc.style.cssText = "margin:6px 0 0 8px;display:flex;gap:8px;";

                const input = document.createElement("input");
                input.type = "text";
                input.placeholder = `Reply to ${name}…`;
                input.maxLength = 150;
                input.style.cssText = "flex:1;min-width:0;border:none;background:#F0F2F5;border-radius:16px;padding:6px 12px;font-size:14px;outline:none;";

                const send = document.createElement("button");
                send.type = "button";
                send.textContent = "Post";
                send.style.cssText = "width:auto;height:auto;margin:0;background:none;color:#1B74E4;font-weight:700;font-size:13px;padding:4px 6px;";

                function submitReply() {
                    const val = input.value.trim();
                    if (!val) return;
                    appendReply(repliesEl, "You", val);
                    rc.remove();
                }

                send.addEventListener("click", submitReply);
                input.addEventListener("keydown", e => { if (e.key === "Enter") submitReply(); });

                rc.appendChild(input);
                rc.appendChild(send);
                col.insertBefore(rc, repliesEl);
                input.focus();
            });
        }

        row.appendChild(avatar);
        row.appendChild(col);
        return { row, repliesEl };
    }

    function appendTopLevel(name, text, imageSrc) {
        const { row, repliesEl } = createCommentRow(name, text, false, imageSrc);
        commentsEl.prepend(row);
        bumpCount();
        const id = idSeq++;
        commentStore.unshift({ id, repliesEl });
        commentLog.unshift({ name, text: text.trim() || "[Photo]", isReply: false });
        if (commentStore.length > 40) commentStore.pop();
        if (activityModalEl && activityModalEl.classList.contains("open") && tabCommentsEl.classList.contains("active")) {
            renderActivityModal("comments");
        }
        return id;
    }

    function appendReply(repliesEl, name, text, imageSrc) {
        repliesEl.style.display = "block";
        const { row } = createCommentRow(name, text, true, imageSrc);
        repliesEl.appendChild(row);
        bumpCount();
        commentLog.unshift({ name, text: `Replied: ${text.trim() || "[Photo]"}`, isReply: true });
        if (activityModalEl && activityModalEl.classList.contains("open") && tabCommentsEl.classList.contains("active")) {
            renderActivityModal("comments");
        }
    }

    function showTyping(name) {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;margin:10px 0;align-items:flex-end;";
        const avatar = createAvatarEl(name, 34);
        const bubble = document.createElement("div");
        bubble.style.cssText = "background:#F0F2F5;border-radius:16px;padding:10px 14px;display:inline-flex;align-items:center;gap:4px;";
        [0, 1, 2].forEach(i => {
            const dot = document.createElement("span");
            dot.style.cssText = `width:6px;height:6px;border-radius:50%;background:#8A8D91;animation:flcBounce 1.1s infinite ease-in-out;animation-delay:${i * 0.15}s;display:inline-block;`;
            bubble.appendChild(dot);
        });
        row.appendChild(avatar);
        row.appendChild(bubble);
        commentsEl.prepend(row);
        typingStatusEl.textContent = `${name} is typing…`;
        return row;
    }

    function hideTyping(row) {
        if (row && row.parentNode) row.remove();
        typingStatusEl.textContent = "";
    }

    function simulateOne() {
        const asReply = commentStore.length > 0 && Math.random() < 0.35;
        const name = pick(NAMES);
        const typingRow = showTyping(name);
        const delay = 900 + Math.random() * 1400;

        setTimeout(() => {
            hideTyping(typingRow);
            if (asReply) {
                const target = pick(commentStore.slice(0, Math.min(3, commentStore.length)));
                appendReply(target.repliesEl, name, pick(REPLIES));
            } else {
                const img = Math.random() < 0.25 ? pick(COMMENT_IMAGE_SLOTS) : null;
                appendTopLevel(name, pick(TOP_COMMENTS), img);
            }
        }, delay);
    }

    const likeTotalEl = document.getElementById("flcLikeTotal");
    const shareCountEl = document.getElementById("flcShareCount");
    const postLikeBtn = document.getElementById("flcPostLikeBtn");
    const postLikeLabelEl = document.getElementById("flcPostLikeLabel");
    const postCommentBtn = document.getElementById("flcPostCommentBtn");
    const postShareBtn = document.getElementById("flcPostShareBtn");
    const postShareLabelEl = document.getElementById("flcPostShareLabel");

    let likeTotal = 341;
    let shareTotal = 18;
    let postLiked = false;

    function getLikersList() {
        const list = [];
        if (postLiked) {
            list.push({ name: "You", reaction: "👍" });
        }
        return list.concat(INITIAL_LIKERS);
    }

    function renderPostLikes() {
        likeTotalEl.textContent = likeTotal.toLocaleString();
        postLikeBtn.classList.toggle("flc-post-liked", postLiked);
        postLikeBtn.setAttribute("aria-pressed", postLiked ? "true" : "false");
        if (postLikeLabelEl) {
            postLikeLabelEl.textContent = postLiked ? "Liked" : "Like";
        }
        if (activityModalEl && activityModalEl.classList.contains("open") && tabLikesEl.classList.contains("active")) {
            renderActivityModal("likes");
        }
    }

    function renderPostShares() {
        shareCountEl.textContent = `${shareTotal.toLocaleString()} ${shareTotal === 1 ? "share" : "shares"}`;
    }

    function renderActivityModal(mode) {
        const isLikes = mode === "likes";
        tabLikesEl.classList.toggle("active", isLikes);
        tabCommentsEl.classList.toggle("active", !isLikes);
        activityBodyEl.innerHTML = "";

        if (isLikes) {
            const likers = getLikersList();
            const heading = document.createElement("div");
            heading.style.cssText = "font-size:12.5px;color:#65676B;margin-bottom:8px;";
            heading.textContent = `Showing ${likers.length} of ${likeTotal.toLocaleString()} people who liked this post`;
            activityBodyEl.appendChild(heading);

            likers.forEach(item => {
                const row = document.createElement("div");
                row.className = "flc-person-row";

                const left = document.createElement("div");
                left.className = "flc-person-left";
                left.appendChild(createAvatarEl(item.name, 36));

                const info = document.createElement("div");
                const nm = document.createElement("div");
                nm.className = "flc-person-name";
                nm.textContent = item.name;
                const sub = document.createElement("div");
                sub.className = "flc-person-sub";
                sub.textContent = item.name === "You" ? "You reacted to this post" : "Reacted to this post";
                info.appendChild(nm);
                info.appendChild(sub);
                left.appendChild(info);

                const badge = document.createElement("span");
                badge.textContent = item.reaction;
                badge.style.fontSize = "16px";

                row.appendChild(left);
                row.appendChild(badge);
                activityBodyEl.appendChild(row);
            });
        } else {
            const heading = document.createElement("div");
            heading.style.cssText = "font-size:12.5px;color:#65676B;margin-bottom:8px;";
            heading.textContent = `${commentCount.toLocaleString()} total comments & replies`;
            activityBodyEl.appendChild(heading);

            if (!commentLog.length) {
                const empty = document.createElement("div");
                empty.className = "flc-person-sub";
                empty.textContent = "No comments yet.";
                activityBodyEl.appendChild(empty);
                return;
            }

            commentLog.forEach(entry => {
                const row = document.createElement("div");
                row.className = "flc-person-row";

                const left = document.createElement("div");
                left.className = "flc-person-left";
                left.appendChild(createAvatarEl(entry.name, 36));

                const info = document.createElement("div");
                const nm = document.createElement("div");
                nm.className = "flc-person-name";
                nm.textContent = entry.name;
                const sub = document.createElement("div");
                sub.className = "flc-person-sub";
                sub.textContent = entry.text;
                info.appendChild(nm);
                info.appendChild(sub);
                left.appendChild(info);

                row.appendChild(left);
                activityBodyEl.appendChild(row);
            });
        }
    }

    function openActivityModal(mode) {
        if (!activityModalEl) return;
        renderActivityModal(mode);
        activityModalEl.classList.add("open");
    }

    function closeActivityModal() {
        if (!activityModalEl) return;
        activityModalEl.classList.remove("open");
    }

    function closeSharePopover() {
        if (!sharePopoverEl) return;
        sharePopoverEl.classList.remove("open");
        if (postShareBtn) {
            postShareBtn.setAttribute("aria-expanded", "false");
            postShareBtn.classList.remove("flc-share-active");
        }
    }

    function recordShareAndFeedback(feedbackText) {
        shareTotal += 1;
        renderPostShares();
        if (postShareLabelEl) {
            postShareLabelEl.textContent = feedbackText || "Shared";
            setTimeout(() => {
                postShareLabelEl.textContent = "Share";
            }, 1600);
        }
        closeSharePopover();
    }

    renderPostLikes();
    renderPostShares();
    renderCommentCount();

    if (likeSummaryBtn) {
        likeSummaryBtn.addEventListener("click", () => openActivityModal("likes"));
    }

    if (commentSummaryBtn) {
        commentSummaryBtn.addEventListener("click", () => openActivityModal("comments"));
    }

    if (tabLikesEl) {
        tabLikesEl.addEventListener("click", () => renderActivityModal("likes"));
    }

    if (tabCommentsEl) {
        tabCommentsEl.addEventListener("click", () => renderActivityModal("comments"));
    }

    if (activityCloseEl) {
        activityCloseEl.addEventListener("click", closeActivityModal);
    }

    if (activityModalEl) {
        activityModalEl.addEventListener("click", (e) => {
            if (e.target === activityModalEl) closeActivityModal();
        });
    }

    postLikeBtn.addEventListener("click", () => {
        postLiked = !postLiked;
        likeTotal += postLiked ? 1 : -1;
        renderPostLikes();
    });

    postCommentBtn.addEventListener("click", () => {
        const composerInput = document.getElementById("flcComposerInput");
        commentsEl.scrollTop = 0;
        if (composerInput) {
            composerInput.focus({ preventScroll: true });
        }
    });

    postShareBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!sharePopoverEl) return;
        const willOpen = !sharePopoverEl.classList.contains("open");
        sharePopoverEl.classList.toggle("open", willOpen);
        postShareBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        postShareBtn.classList.toggle("flc-share-active", willOpen);
    });

    if (shareNativeBtn) {
        shareNativeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const shareTitle = document.title;
            const shareUrl = window.location.href;
            if (navigator.share) {
                navigator.share({ title: shareTitle, url: shareUrl }).catch(() => {});
            } else if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(shareUrl).catch(() => {});
            }
            recordShareAndFeedback("Shared");
        });
    }

    if (shareCopyBtn) {
        shareCopyBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const shareUrl = window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(shareUrl).catch(() => {});
            }
            recordShareAndFeedback("Link Copied");
        });
    }

    if (shareWhatsAppBtn) {
        shareWhatsAppBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const text = encodeURIComponent(`${document.title} - ${window.location.href}`);
            window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
            recordShareAndFeedback("Shared");
        });
    }

    document.addEventListener("click", (e) => {
        if (sharePopoverEl && sharePopoverEl.classList.contains("open")) {
            if (!sharePopoverEl.contains(e.target) && e.target !== postShareBtn && !postShareBtn.contains(e.target)) {
                closeSharePopover();
            }
        }
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeSharePopover();
            closeActivityModal();
            if (photoMenuSheetEl && photoMenuSheetEl.classList.contains("open")) {
                closePhotoMenu();
            } else if (lightboxEl && lightboxEl.classList.contains("open")) {
                closeLightbox();
            }
        }
    });

    const attachBtn = document.getElementById("flcAttachBtn");
    const fileInput = document.getElementById("flcFileInput");
    const attachPreview = document.getElementById("flcAttachPreview");
    const attachImg = document.getElementById("flcAttachImg");
    const attachRemove = document.getElementById("flcAttachRemove");
    let pendingImageDataUrl = null;

    attachBtn.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
        const file = fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            pendingImageDataUrl = e.target.result;
            attachImg.src = pendingImageDataUrl;
            attachPreview.style.display = "block";
        };
        reader.readAsDataURL(file);
    });

    attachRemove.addEventListener("click", () => {
        pendingImageDataUrl = null;
        fileInput.value = "";
        attachPreview.style.display = "none";
    });

    document.getElementById("flcComposerForm").addEventListener("submit", function (e) {
        e.preventDefault();
        const input = document.getElementById("flcComposerInput");
        const val = input.value.trim();
        if (!val && !pendingImageDataUrl) return;

        appendTopLevel("You", val || " ", pendingImageDataUrl);
        input.value = "";
        pendingImageDataUrl = null;
        fileInput.value = "";
        attachPreview.style.display = "none";
    });

    const seed = [
        ["Sipho Dlamini", pick(TOP_COMMENTS), [["Thandiwe Nkosi", pick(REPLIES)]]],
        ["Bongani Zulu", pick(TOP_COMMENTS), []],
        ["Lerato Mokoena", pick(TOP_COMMENTS), [["Zanele Khumalo", pick(REPLIES)]]]
    ];

    seed.slice().reverse().forEach(([name, text, replies]) => {
        const id = appendTopLevel(name, text, null);
        const entry = commentStore.find(c => c.id === id);
        replies.forEach(([rn, rt]) => appendReply(entry.repliesEl, rn, rt, null));
    });

    (function loop() {
        simulateOne();
        setTimeout(loop, 3200 + Math.random() * 800);
    })();
})();
