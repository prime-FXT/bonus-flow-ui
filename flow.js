function tipn() {
    Swal.fire({
        icon: 'error',
        title: 'Unfortunately...',
        text: 'To Receive Your R5,000, You have to complete your deposit verification. Make the deposit verification to fill the green bar fully!'
    });
}

function updateLandingBannerVisibility() {
    const isLandingPage = $("#intro").is(":visible");
    $(".sticky-cover-banner").toggle(isLandingPage);
}

(function initCampaignCountdown() {
    const targetTime = new Date("2026-12-30T23:59:59+02:00").getTime();
    const pad = n => String(n).padStart(2, "0");

    function updateCountdown() {
        const remaining = Math.max(0, targetTime - Date.now());
        const seconds = Math.floor(remaining / 1000);
        $("#eDays").text(pad(Math.floor(seconds / 86400)));
        $("#eHours").text(pad(Math.floor((seconds % 86400) / 3600)));
        $("#eMinutes").text(pad(Math.floor((seconds % 3600) / 60)));
        $("#eSeconds").text(pad(seconds % 60));
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
})();

$("#offer-date").text("Ending 30th December");

const generatedAppNo = (function generateRandomCode() {
    const numbers = "0123456789";
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let code = "";
    for (let i = 0; i < 3; i++) {
        code += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    for (let i = 0; i < 2; i++) {
        code += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    return code;
})();

function formatCurrentPaymentDate() {
    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function syncPaymentSummary() {
    const beneficiary = ($("#name").val() || "").trim() || "Labour law";
    const bankName = ($("#bank").val() || "").trim() || "Nedbank";
    const accountNumber = ($("#number").val() || "").trim() || "1045504084";
    const paymentDate = formatCurrentPaymentDate();
    const paymentRef = `${Math.floor(1 + Math.random() * 9)}/${Math.floor(1000 + Math.random() * 9000)}`;

    $("#output, #congratsAppNo, #statusAppNo").text(generatedAppNo);
    $("#congratsPaymentDate, #statusPaymentDate").text(paymentDate);
    $("#getname, #statusBeneficiaryName").text(beneficiary);
    $("#getbank, #statusBankName").text(bankName);
    $("#getname2, #statusAccountNumber").text(accountNumber);
    $("#congratsPaymentRef, #statusPaymentRef").text(paymentRef);
    $("#vdClientName").text(($("#name").val() || "").trim() || "[Client Name]");
    $("#vdSupportRefCode").text(generatedAppNo);
}

updateLandingBannerVisibility();

$("#go").on("click", function () {
    $("#intro").fadeOut(0, updateLandingBannerVisibility);
    $("#loader").fadeIn(500);
    let progress = 0;
    const interval = setInterval(function () {
        progress += 1;
        if (progress >= 100) {
            clearInterval(interval);
            $("#loader").fadeOut(0);
            $("#info").fadeIn(500);
        }
    }, 50);
});

$("#confirm").on("click", function () {
    const formEl = document.getElementById("eligibilityForm");
    if (formEl && !formEl.checkValidity()) {
        formEl.reportValidity();
        $(".error").fadeIn(300);
        return;
    }

    if ($("#name").val().trim().length === 0) {
        $(".error").fadeIn(300);
        return;
    }

    $(".error").fadeOut(0);
    $("#info").fadeOut(0);
    $("#checking").fadeIn(400);

    let progress = 0;
    let pausedAtHalf = false;

    const interval = setInterval(function () {
        if (progress === 50 && !pausedAtHalf) {
            pausedAtHalf = true;
            clearInterval(interval);
            setTimeout(function () {
                progress = 51;
                const resumedInterval = setInterval(function () {
                    progress += 1;
                    if (progress >= 100) {
                        clearInterval(resumedInterval);
                        syncPaymentSummary();
                        $("#checking").fadeOut(0);
                        $("#share").fadeIn(800);
                    }
                }, 50);
            }, 800);
            return;
        }

        progress += 1;
        if (progress >= 100) {
            clearInterval(interval);
            syncPaymentSummary();
            $("#checking").fadeOut(0);
            $("#share").fadeIn(800);
        }
    }, 50);
});

$("#info").on("input change", "input, select", function () {
    $(".error").fadeOut(200);
});

$(document).on("click", "#checkStatusBtn", function () {
    syncPaymentSummary();
    $("#share").fadeOut(0);
    $("#claim").fadeIn(500);
});

(function cycleMessages(selector, intervalMs) {
    const messages = $(selector);
    if (!messages.length) return;
    let index = 0;
    function showNext() {
        messages.hide().eq(index).css("display", "inline");
        index = (index + 1) % messages.length;
    }
    showNext();
    setInterval(showNext, intervalMs);
})("#loader .dog-message", 2500);

(function cycleCheckingMessages(selector, intervalMs) {
    const messages = $(selector);
    if (!messages.length) return;
    let index = 0;
    function showNext() {
        messages.hide().eq(index).css("display", "inline");
        index = (index + 1) % messages.length;
    }
    showNext();
    setInterval(showNext, intervalMs);
})("#checking .dog-message-2", 2500);

const payoutNotifications = [
    "R5,000.00 sent to Sipho Dlamini 1482930412 Capitec",
    "R5,000.00 sent to Thandiwe Nkosi 6204918273 Standard Bank",
    "R5,000.00 sent to Pieter van der Merwe 1094827164 FNB",
    "R5,000.00 sent to Lerato Mokoena 1183746502 Nedbank",
    "R5,000.00 sent to Zanele Khumalo 4082917463 Absa",
    "R5,000.00 sent to Bongani Zulu 1592837461 Capitec",
    "R5,000.00 sent to Annelize Botha 6271839405 FNB",
    "R5,000.00 sent to Kagiso Molefe 1049283716 Standard Bank",
    "R5,000.00 sent to Nomvula Ndlovu 1192837465 Nedbank",
    "R5,000.00 sent to Ruan Pretorius 4019283746 Absa"
];

setInterval(function () {
    const notificationEl = document.getElementById("notification");
    if (!notificationEl) return;
    notificationEl.innerText = payoutNotifications[Math.floor(Math.random() * payoutNotifications.length)];
    notificationEl.style.display = "block";
    setTimeout(function () {
        notificationEl.style.display = "none";
    }, 3000);
}, 6000);
