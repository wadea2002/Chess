/* ============================================
   users.js — إدارة بيانات اللاعبين في Firestore
   ============================================ */

/* جلب بيانات اللاعب من Firestore */
function loadUserData(uid) {
    return db.collection("users").doc(uid).get()
        .then(doc => {
            if (doc.exists) {
                playerProfile = doc.data();
                console.log("✔ تم تحميل بيانات اللاعب:", playerProfile);
                return playerProfile;
            } else {
                console.warn("⚠ لا يوجد مستند لهذا اللاعب");
                return null;
            }
        })
        .catch(err => {
            console.error("خطأ في تحميل بيانات اللاعب:", err);
        });
}

/* تحديث بيانات اللاعب */
function updateUserData(uid, data) {
    return db.collection("users").doc(uid).update(data)
        .then(() => {
            console.log("✔ تم تحديث بيانات اللاعب");
        })
        .catch(err => {
            console.error("خطأ في تحديث بيانات اللاعب:", err);
        });
}

/* تحديث الرصيد */
function updateCoins(amount) {
    if (!currentUser) return;

    playerProfile.coins += amount;

    updateUserData(currentUser.uid, {
        coins: playerProfile.coins
    });

    loadProfileScreen();
}

/* تحديث الإحصائيات */
function updateStats(win) {
    if (!currentUser) return;

    if (win) {
        playerProfile.wins++;
        playerProfile.rating += 10;
    } else {
        playerProfile.losses++;
        playerProfile.rating -= 5;
    }

    updateUserData(currentUser.uid, {
        wins: playerProfile.wins,
        losses: playerProfile.losses,
        rating: playerProfile.rating
    });
}

/* تحديث اسم اللاعب */
function updatePlayerName(newName) {
    if (!currentUser) return;

    playerProfile.name = newName;

    updateUserData(currentUser.uid, {
        name: newName
    });

    loadProfileScreen();
}