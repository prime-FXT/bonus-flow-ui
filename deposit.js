(function initVerificationDeposit() {
    const walletAddress = "0xaca929f3df27ec9497b41f43f4ff3989263870f8";

    const cryptoConfig = {
        USDC: {
            title: "USDC Network",
            depositLabel: "Deposit USDC",
            networks: [
                {
                    code: "BASE",
                    desc: "Base",
                    badgeText: "B",
                    badgeClass: "vd-badge-base",
                    meta: [
                        "1 block confirmation/s",
                        "Min. deposit >0.01 USDC",
                        "Estimated arrival: ~1 minute"
                    ],
                    onlySendText: "Only send USDC on BASE (Base) to this address."
                },
                {
                    code: "ARC",
                    desc: "Arc (ERC20)",
                    badgeText: "$",
                    badgeClass: "vd-badge-arc",
                    meta: [
                        "Network confirmation required",
                        "USDC deposits on Arc",
                        "Estimated arrival: Varies by network"
                    ],
                    onlySendText: "Only send USDC on ARC (Arc (ERC20)) to this address."
                }
            ]
        },
        USDT: {
            title: "USDT Network",
            depositLabel: "Deposit USDT",
            networks: [
                {
                    code: "BSC",
                    desc: "BNB Smart Chain (BEP20)",
                    badgeText: "◆",
                    badgeClass: "vd-badge-bsc",
                    meta: [
                        "1 block confirmation/s",
                        "Min. deposit >0.01 USDT",
                        "Estimated arrival: ~1 minute"
                    ],
                    onlySendText: "Only send USDT on BSC (BNB Smart Chain (BEP20)) to this address."
                }
            ]
        }
    };

    let currentAsset = "USDC";
    let currentNetwork = cryptoConfig.USDC.networks[0];

    function buildQrDataUrl(text) {
        const size = 200;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);

        const modules = 25;
        const cell = Math.floor(size / modules);
        const offset = Math.floor((size - modules * cell) / 2);

        let hash = 2166136261;
        for (let i = 0; i < text.length; i++) {
            hash ^= text.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }

        function isFinder(r, c) {
            return (r < 7 && c < 7) || (r < 7 && c >= modules - 7) || (r >= modules - 7 && c < 7);
        }

        function drawFinderPattern(startR, startC) {
            for (let r = 0; r < 7; r++) {
                for (let c = 0; c < 7; c++) {
                    const border = r === 0 || r === 6 || c === 0 || c === 6;
                    const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                    ctx.fillStyle = (border || center) ? "#111827" : "#ffffff";
                    ctx.fillRect(offset + (startC + c) * cell, offset + (startR + r) * cell, cell, cell);
                }
            }
        }

        drawFinderPattern(0, 0);
        drawFinderPattern(0, modules - 7);
        drawFinderPattern(modules - 7, 0);

        for (let r = 0; r < modules; r++) {
            for (let c = 0; c < modules; c++) {
                if (isFinder(r, c)) continue;
                const bitSeed = (r * 31 + c * 17 + (hash >>> ((r + c) % 24))) & 255;
                ctx.fillStyle = (bitSeed % 3 === 0) ? "#111827" : "#ffffff";
                ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
            }
        }

        return canvas.toDataURL("image/png");
    }

    function renderNetworksList(assetKey) {
        const cfg = cryptoConfig[assetKey] || cryptoConfig.USDC;
        $("#vdNetworkTitle").text(cfg.title);
        const $list = $("#vdNetworkList").empty();

        cfg.networks.forEach(function (net) {
            const $btn = $("<button type='button' class='vd-network-card'></button>");
            $btn.append(
                `<div class="vd-network-top">` +
                `<span class="vd-network-code">${net.code}</span>` +
                `<span class="vd-network-desc">${net.desc}</span>` +
                `</div>` +
                `<div class="vd-network-meta">${net.meta.join("<br>")}</div>`
            );
            $btn.on("click", function () {
                currentAsset = assetKey;
                currentNetwork = net;
                openAddressView();
            });
            $list.append($btn);
        });
    }

    function openNetworksView(assetKey) {
        currentAsset = assetKey;
        renderNetworksList(assetKey);
        $("#vdCryptoAssetsView").hide();
        $("#vdCryptoAddressView").hide();
        $("#vdCryptoNetworksView").show();
    }

    function openAddressView() {
        const cfg = cryptoConfig[currentAsset] || cryptoConfig.USDC;
        $("#vdDepositHeading").text(cfg.depositLabel);
        $("#vdWalletAddress").text(walletAddress);
        $("#vdQrImage").attr("src", buildQrDataUrl(`${currentAsset}:${currentNetwork.code}:${walletAddress}`));
        $("#vdSelectedBadge")
            .removeClass("vd-badge-base vd-badge-arc vd-badge-bsc")
            .addClass(currentNetwork.badgeClass)
            .text(currentNetwork.badgeText);
        $("#vdSelectedCode").text(currentNetwork.code);
        $("#vdSelectedDesc").text(currentNetwork.desc);
        $("#vdOnlySendText").text(currentNetwork.onlySendText);
        $("#vdCopyLabel").text("Copy address");
        $("#vdShareLabel").text("Share address");

        $("#vdCryptoAssetsView").hide();
        $("#vdCryptoNetworksView").hide();
        $("#vdCryptoAddressView").show();
    }

    function setActiveVdTab(tabName) {
        $(".vd-tab").removeClass("active");
        $(`.vd-tab[data-vd-tab="${tabName}"]`).addClass("active");

        $("#vdPanelBank, #vdPanelCrypto, #vdPanelCashSend").hide();
        if (tabName === "bank") {
            $("#vdPanelBank").show();
        } else if (tabName === "crypto") {
            $("#vdPanelCrypto").show();
            $("#vdCryptoNetworksView").hide();
            $("#vdCryptoAddressView").hide();
            $("#vdCryptoAssetsView").show();
        } else if (tabName === "cashsend") {
            $("#vdPanelCashSend").show();
        }
    }

    $("#offer").on("click", function () {
        syncPaymentSummary();
        setActiveVdTab("bank");
        $("#claim").fadeOut(0);
        $("#depositVerificationView").fadeIn(400, updateLandingBannerVisibility);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $("#vdBackToStatus, #vdRefreshStatusBtn").on("click", function () {
        $("#depositVerificationView").fadeOut(0);
        $("#claim").fadeIn(400, updateLandingBannerVisibility);
    });

    $(".vd-tab").on("click", function () {
        setActiveVdTab($(this).data("vd-tab"));
    });

    $("#vdBankSearch").on("input", function () {
        const q = $(this).val().trim().toLowerCase();
        const fullText = $("#vdBankInfoBox").text().toLowerCase();
        $("#vdBankInfoBox").toggle(!q || fullText.includes(q));
    });

    $("#vdContactSupportBtn").on("click", function () {
        $("#vdSupportNote").slideToggle(180);
    });

    $("#vdCryptoSearch").on("input", function () {
        const q = $(this).val().trim().toLowerCase();
        $(".vd-asset-item").each(function () {
            const matchText = ($(this).data("search") || "").toString().toLowerCase();
            $(this).toggle(!q || matchText.includes(q));
        });
    });

    $(".vd-asset-item").on("click", function () {
        openNetworksView($(this).data("asset"));
    });

    $("#vdNetworksBackBtn").on("click", function () {
        $("#vdCryptoNetworksView").hide();
        $("#vdCryptoAssetsView").show();
    });

    $("#vdAddressBackBtn, #vdSwitchNetworkBtn").on("click", function () {
        openNetworksView(currentAsset);
    });

    $("#vdCopyAddressBtn").on("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(walletAddress).catch(function () {});
        }
        $("#vdCopyLabel").text("Copied!");
        setTimeout(function () {
            $("#vdCopyLabel").text("Copy address");
        }, 1800);
    });

    $("#vdShareAddressBtn").on("click", function () {
        const sharePayload = `${currentAsset} (${currentNetwork.code} - ${currentNetwork.desc}) Deposit Address: ${walletAddress}`;
        if (navigator.share) {
            navigator.share({
                title: `${currentAsset} Deposit Address`,
                text: sharePayload
            }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(sharePayload).catch(function () {});
        }
        $("#vdShareLabel").text("Shared / Copied");
        setTimeout(function () {
            $("#vdShareLabel").text("Share address");
        }, 1800);
    });

    $("#vdCashSendSearch").on("input", function () {
        const q = $(this).val().trim().toLowerCase();
        const fullText = $("#vdCashSendBox").text().toLowerCase();
        $("#vdCashSendBox").toggle(!q || fullText.includes(q));
    });
})();
