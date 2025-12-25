/* ============================================
   admin-panel.js — لوحة تحكم الإدارة
   ============================================ */

// شاشة لوحة تحكم الإدارة
function loadAdminDashboard() {
    if (!hasPermission('view_site_stats')) {
        showErrorMessage("غير مصرح لك بالوصول إلى لوحة التحكم");
        if (typeof loadScreen === 'function') loadScreen('home');
        return;
    }
    
    const userRole = getUserRole();
    const roleName = userRole === 'super' ? 'مدير عام' : 
                    userRole === 'admin' ? 'مدير' : 'مشرف';
    
    screenContainer.innerHTML = `
        <div id="admin-dashboard" class="reveal">
            <!-- الهيدر -->
            <div class="admin-header">
                <h2 class="admin-title">
                    <i class="fas fa-shield-alt"></i>
                    لوحة التحكم - ${roleName}
                </h2>
                <div class="admin-stats-bar">
                    <div class="stat-card">
                        <i class="fas fa-users"></i>
                        <div class="stat-value" id="total-users">0</div>
                        <div class="stat-label">المستخدمين</div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-coins"></i>
                        <div class="stat-value" id="site-balance">0</div>
                        <div class="stat-label">رصيد الموقع</div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-chart-line"></i>
                        <div class="stat-value" id="net-profit">0</div>
                        <div class="stat-label">الربح الصافي</div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-gamepad"></i>
                        <div class="stat-value" id="total-games">0</div>
                        <div class="stat-label">المباريات</div>
                    </div>
                </div>
            </div>
            
            <!-- التبويبات -->
            <div class="admin-tabs">
                <button class="admin-tab active" data-tab="users-management">
                    <i class="fas fa-user-cog"></i>
                    إدارة المستخدمين
                </button>
                
                <button class="admin-tab" data-tab="financial-management">
                    <i class="fas fa-money-bill-wave"></i>
                    الإدارة المالية
                </button>
                
                ${userRole === 'super' ? `
                <button class="admin-tab" data-tab="system-management">
                    <i class="fas fa-cogs"></i>
                    إدارة النظام
                </button>
                ` : ''}
                
                <button class="admin-tab" data-tab="reports">
                    <i class="fas fa-chart-bar"></i>
                    التقارير والإحصائيات
                </button>
            </div>
            
            <!-- المحتوى -->
            <div class="admin-content">
                <div id="users-management" class="tab-content active">
                    <div class="section-header">
                        <h3><i class="fas fa-users"></i> إدارة المستخدمين</h3>
                        ${hasPermission('create_moderators') ? `
                        <button class="btn" onclick="showCreateUserModal()">
                            <i class="fas fa-user-plus"></i>
                            إنشاء حساب جديد
                        </button>
                        ` : ''}
                    </div>
                    <div id="users-list" class="users-grid">
                        <div class="loading-spinner">
                            <i class="fas fa-spinner fa-spin"></i>
                            <p>جاري تحميل المستخدمين...</p>
                        </div>
                    </div>
                </div>
                
                <div id="financial-management" class="tab-content">
                    <div class="section-header">
                        <h3><i class="fas fa-coins"></i> الإدارة المالية</h3>
                    </div>
                    <div class="finance-cards">
                        <div class="finance-card">
                            <h4><i class="fas fa-money-check-alt"></i> إدارة الرصيد</h4>
                            <div id="balance-management">
                                <p>حدد مستخدماً لإدارة رصيده...</p>
                            </div>
                        </div>
                        <div class="finance-card">
                            <h4><i class="fas fa-history"></i> آخر المعاملات</h4>
                            <div id="recent-transactions">
                                <p>جاري تحميل المعاملات...</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                ${userRole === 'super' ? `
                <div id="system-management" class="tab-content">
                    <div class="section-header">
                        <h3><i class="fas fa-server"></i> إدارة النظام</h3>
                    </div>
                    <div class="system-controls">
                        <div class="control-group">
                            <h4><i class="fas fa-user-shield"></i> إدارة المديرين</h4>
                            <div id="admins-list">
                                <p>جاري تحميل المديرين...</p>
                            </div>
                        </div>
                        <div class="control-group">
                            <h4><i class="fas fa-clipboard-list"></i> سجلات النظام</h4>
                            <div id="system-logs">
                                <p>جاري تحميل السجلات...</p>
                            </div>
                        </div>
                    </div>
                </div>
                ` : ''}
                
                <div id="reports" class="tab-content">
                    <div class="section-header">
                        <h3><i class="fas fa-chart-pie"></i> التقارير والإحصائيات</h3>
                    </div>
                    <div class="reports-grid">
                        <div class="report-card">
                            <h4><i class="fas fa-chart-line"></i> الإحصائيات المالية</h4>
                            <div id="financial-stats">
                                <p>جاري تحميل الإحصائيات...</p>
                            </div>
                        </div>
                        <div class="report-card">
                            <h4><i class="fas fa-user-chart"></i> نشاط المستخدمين</h4>
                            <div id="user-activity-stats">
                                <p>جاري تحميل النشاط...</p>
                            </div>
                        </div>
                        <div class="report-card">
                            <h4><i class="fas fa-gamepad"></i> إحصائيات اللعب</h4>
                            <div id="game-stats">
                                <p>جاري تحميل إحصائيات اللعب...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- نافذة إنشاء مستخدم -->
        <div id="create-user-modal" class="modal" style="display: none;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-user-plus"></i> إنشاء حساب جديد</h3>
                    <button class="modal-close" onclick="closeModal('create-user-modal')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label><i class="fas fa-envelope"></i> البريد الإلكتروني</label>
                        <input type="email" id="new-user-email" placeholder="user@example.com" class="form-control">
                    </div>
                    <div class="form-group">
                        <label><i class="fas fa-key"></i> كلمة المرور</label>
                        <input type="password" id="new-user-password" placeholder="********" class="form-control">
                        <small class="form-text">يجب أن تكون 6 أحرف على الأقل</small>
                    </div>
                    <div class="form-group">
                        <label><i class="fas fa-user-tag"></i> الدور</label>
                        <select id="new-user-role" class="form-control">
                            <option value="player">لاعب</option>
                            ${hasPermission('create_moderators') ? '<option value="moderator">مشرف</option>' : ''}
                            ${hasPermission('create_admins') ? '<option value="admin">مدير</option>' : ''}
                            ${hasPermission('full_control') ? '<option value="super">مدير عام</option>' : ''}
                        </select>
                    </div>
                    <div class="form-group">
                        <label><i class="fas fa-coins"></i> الرصيد الابتدائي</label>
                        <input type="number" id="new-user-balance" value="100" class="form-control">
                    </div>
                    <div class="form-group">
                        <label><i class="fas fa-signature"></i> اسم العرض (اختياري)</label>
                        <input type="text" id="new-user-displayname" placeholder="اسم اللاعب" class="form-control">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn" onclick="closeModal('create-user-modal')">إلغاء</button>
                    <button class="btn btn-primary" onclick="createNewUser()">إنشاء الحساب</button>
                </div>
            </div>
        </div>
        
        <!-- نافذة إدارة الرصيد -->
        <div id="balance-modal" class="modal" style="display: none;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-coins"></i> إدارة الرصيد</h3>
                    <button class="modal-close" onclick="closeModal('balance-modal')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div id="balance-user-info"></div>
                    <div class="form-group">
                        <label>المبلغ</label>
                        <input type="number" id="balance-amount" placeholder="أدخل المبلغ" class="form-control">
                    </div>
                    <div class="form-group">
                        <label>نوع العملية</label>
                        <select id="balance-operation" class="form-control">
                            <option value="add">إضافة رصيد</option>
                            <option value="deduct">خصم رصيد</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>السبب</label>
                        <textarea id="balance-reason" placeholder="سبب العملية..." class="form-control" rows="3"></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn" onclick="closeModal('balance-modal')">إلغاء</button>
                    <button class="btn btn-primary" onclick="processBalanceOperation()">تنفيذ العملية</button>
                </div>
            </div>
        </div>
    `;
    
    // تحميل البيانات
    loadAdminStats();
    loadUsersList();
    loadRecentTransactions();
    
    if (userRole === 'super') {
        loadAdminsList();
        loadSystemLogs();
    }
    
    loadFinancialStats();
    loadUserActivityStats();
    loadGameStats();
    
    // إعداد أحداث التبويبات
    setupAdminTabs();
}

// تحميل إحصائيات لوحة التحكم
async function loadAdminStats() {
    try {
        const stats = await getSiteStats();
        
        document.getElementById('total-users').textContent = stats.totalUsers || 0;
        document.getElementById('site-balance').textContent = (stats.netProfit || 0) + ' نقطة';
        document.getElementById('net-profit').textContent = (stats.netProfit || 0) + ' نقطة';
        document.getElementById('total-games').textContent = stats.totalGames || 0;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل الإحصائيات:", error);
        showErrorMessage("فشل في تحميل إحصائيات الموقع");
    }
}

// تحميل قائمة المستخدمين
async function loadUsersList() {
    try {
        const users = await getAllUsers(50);
        const usersList = document.getElementById('users-list');
        
        if (!users.length) {
            usersList.innerHTML = '<p class="empty-state">لا يوجد مستخدمين</p>';
            return;
        }
        
        let usersHTML = '';
        
        users.forEach(user => {
            const roleNames = {
                player: { name: 'لاعب', color: '#9b4dff', icon: 'fas fa-user' },
                moderator: { name: 'مشرف', color: '#ff6b00', icon: 'fas fa-shield-alt' },
                admin: { name: 'مدير', color: '#28a745', icon: 'fas fa-crown' },
                super: { name: 'مدير عام', color: '#dc3545', icon: 'fas fa-star' }
            };
            
            const roleInfo = roleNames[user.role] || roleNames.player;
            const statusClass = user.isBanned ? 'banned' : 'active';
            const statusText = user.isBanned ? 'محظور' : 'نشط';
            
            usersHTML += `
                <div class="user-card ${statusClass}" data-user-id="${user.id}">
                    <div class="user-card-header">
                        <div class="user-avatar" style="background: ${roleInfo.color}">
                            <i class="${roleInfo.icon}"></i>
                        </div>
                        <div class="user-info">
                            <div class="user-name">${user.displayName || user.email.split('@')[0]}</div>
                            <div class="user-email">${user.email}</div>
                            <div class="user-role" style="color: ${roleInfo.color}">
                                <i class="${roleInfo.icon}"></i> ${roleInfo.name}
                            </div>
                        </div>
                    </div>
                    <div class="user-card-body">
                        <div class="user-stats">
                            <div class="stat">
                                <i class="fas fa-coins"></i>
                                <span>${user.balance || 0} نقطة</span>
                            </div>
                            <div class="stat">
                                <i class="fas fa-gamepad"></i>
                                <span>${user.gamesPlayed || 0} مباراة</span>
                            </div>
                        </div>
                        <div class="user-status ${statusClass}">
                            <i class="fas fa-circle"></i> ${statusText}
                        </div>
                    </div>
                    <div class="user-card-actions">
                        ${!user.isBanned ? `
                        <button class="action-btn" onclick="manageUserBalance('${user.id}', '${user.email}', ${user.balance || 0})" title="إدارة الرصيد">
                            <i class="fas fa-coins"></i>
                        </button>
                        ` : ''}
                        
                        ${hasPermission('ban_players') ? `
                        ${user.isBanned ? `
                        <button class="action-btn btn-success" onclick="unbanUserAction('${user.id}')" title="فك الحظر">
                            <i class="fas fa-unlock"></i>
                        </button>
                        ` : `
                        <button class="action-btn btn-warning" onclick="banUserAction('${user.id}')" title="حظر">
                            <i class="fas fa-ban"></i>
                        </button>
                        `}
                        ` : ''}
                        
                        ${hasPermission('delete_accounts') && user.role !== 'super' ? `
                        <button class="action-btn btn-danger" onclick="deleteUserAction('${user.id}')" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        usersList.innerHTML = usersHTML;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل المستخدمين:", error);
        document.getElementById('users-list').innerHTML = 
            '<p class="error-state">فشل في تحميل المستخدمين: ' + error.message + '</p>';
    }
}

// تحميل آخر المعاملات
async function loadRecentTransactions() {
    try {
        const transactions = await getTransactionLogs(10);
        const container = document.getElementById('recent-transactions');
        
        if (!transactions.length) {
            container.innerHTML = '<p class="empty-state">لا توجد معاملات</p>';
            return;
        }
        
        let html = '<div class="transactions-list">';
        
        transactions.forEach(transaction => {
            const amount = transaction.amount;
            const type = transaction.type;
            const isDeposit = amount > 0;
            
            html += `
                <div class="transaction-item ${isDeposit ? 'deposit' : 'withdrawal'}">
                    <div class="transaction-icon">
                        <i class="fas fa-${isDeposit ? 'arrow-down' : 'arrow-up'}"></i>
                    </div>
                    <div class="transaction-info">
                        <div class="transaction-amount ${isDeposit ? 'positive' : 'negative'}">
                            ${isDeposit ? '+' : '-'} ${Math.abs(amount)} نقطة
                        </div>
                        <div class="transaction-desc">${transaction.description || 'عملية مالية'}</div>
                        <div class="transaction-date">
                            ${new Date(transaction.timestamp?.toDate()).toLocaleString('ar-EG')}
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل المعاملات:", error);
        document.getElementById('recent-transactions').innerHTML = 
            '<p class="error-state">فشل في تحميل المعاملات</p>';
    }
}

// دوال الإدارة
function showCreateUserModal() {
    document.getElementById('create-user-modal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

async function createNewUser() {
    const email = document.getElementById('new-user-email').value.trim();
    const password = document.getElementById('new-user-password').value.trim();
    const role = document.getElementById('new-user-role').value;
    const balance = parseInt(document.getElementById('new-user-balance').value) || 0;
    const displayName = document.getElementById('new-user-displayname').value.trim();
    
    if (!email || !password) {
        showErrorMessage("الرجاء إدخال البريد وكلمة المرور");
        return;
    }
    
    if (password.length < 6) {
        showErrorMessage("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
        return;
    }
    
    if (balance < 0) {
        showErrorMessage("الرصيد يجب أن يكون صفر أو أكبر");
        return;
    }
    
    try {
        const result = await createUserAccount(email, password, role, {
            balance: balance,
            displayName: displayName || undefined
        });
        
        if (result.success) {
            showSuccessMessage(`تم إنشاء حساب ${role} بنجاح`);
            closeModal('create-user-modal');
            
            // تحديث القوائم
            loadUsersList();
            loadAdminStats();
            
            // تنظيف الحقول
            document.getElementById('new-user-email').value = '';
            document.getElementById('new-user-password').value = '';
            document.getElementById('new-user-displayname').value = '';
        }
        
    } catch (error) {
        showErrorMessage(error.message);
    }
}

function manageUserBalance(userId, userEmail, currentBalance) {
    const modal = document.getElementById('balance-modal');
    const userInfo = document.getElementById('balance-user-info');
    
    userInfo.innerHTML = `
        <div class="balance-user-details">
            <div class="detail">
                <strong>المستخدم:</strong> ${userEmail}
            </div>
            <div class="detail">
                <strong>الرصيد الحالي:</strong> <span class="current-balance">${currentBalance} نقطة</span>
            </div>
        </div>
    `;
    
    // تعيين بيانات المستخدم في الحقول المخفية
    modal.setAttribute('data-user-id', userId);
    modal.setAttribute('data-current-balance', currentBalance);
    
    // تنظيف الحقول
    document.getElementById('balance-amount').value = '';
    document.getElementById('balance-reason').value = '';
    
    modal.style.display = 'block';
}

async function processBalanceOperation() {
    const modal = document.getElementById('balance-modal');
    const userId = modal.getAttribute('data-user-id');
    const operation = document.getElementById('balance-operation').value;
    const amount = parseInt(document.getElementById('balance-amount').value) || 0;
    const reason = document.getElementById('balance-reason').value.trim();
    
    if (!userId) {
        showErrorMessage("لم يتم تحديد مستخدم");
        return;
    }
    
    if (amount <= 0) {
        showErrorMessage("المبلغ يجب أن يكون أكبر من الصفر");
        return;
    }
    
    if (!reason) {
        showErrorMessage("الرجاء إدخال سبب العملية");
        return;
    }
    
    try {
        if (operation === 'add') {
            await addUserBalance(userId, amount, reason);
        } else {
            await deductUserBalance(userId, amount, reason);
        }
        
        showSuccessMessage(`تم ${operation === 'add' ? 'إضافة' : 'خصم'} ${amount} نقطة بنجاح`);
        closeModal('balance-modal');
        
        // تحديث القوائم
        loadUsersList();
        loadRecentTransactions();
        loadAdminStats();
        
    } catch (error) {
        showErrorMessage(error.message);
    }
}

async function banUserAction(userId) {
    const reason = prompt("أدخل سبب الحظر:");
    if (!reason) return;
    
    if (!confirm(`هل أنت متأكد من حظر هذا المستخدم؟\nالسبب: ${reason}`)) {
        return;
    }
    
    try {
        await banUser(userId, reason);
        showSuccessMessage("تم حظر المستخدم بنجاح");
        loadUsersList();
        
    } catch (error) {
        showErrorMessage(error.message);
    }
}

async function unbanUserAction(userId) {
    if (!confirm("هل أنت متأكد من فك حظر هذا المستخدم؟")) {
        return;
    }
    
    try {
        await unbanUser(userId);
        showSuccessMessage("تم فك حظر المستخدم بنجاح");
        loadUsersList();
        
    } catch (error) {
        showErrorMessage(error.message);
    }
}

async function deleteUserAction(userId) {
    if (!confirm("⚠️ تحذير: سيتم حذف الحساب نهائياً.\nهل أنت متأكد؟")) {
        return;
    }
    
    try {
        await deleteUserAccount(userId);
        showSuccessMessage("تم حذف الحساب بنجاح");
        loadUsersList();
        loadAdminStats();
        
    } catch (error) {
        showErrorMessage(error.message);
    }
}

// إعداد أحداث التبويبات
function setupAdminTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // إزالة النشط من الكل
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            // إضافة النشط للعنصر الحالي
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// دوال التحميل الإضافية
async function loadAdminsList() {
    try {
        const users = await getAllUsers();
        const admins = users.filter(user => 
            user.role === 'admin' || user.role === 'super' || user.role === 'moderator'
        );
        
        const container = document.getElementById('admins-list');
        
        if (!admins.length) {
            container.innerHTML = '<p class="empty-state">لا يوجد مديرين</p>';
            return;
        }
        
        let html = '<div class="admins-grid">';
        
        admins.forEach(admin => {
            const roleNames = {
                moderator: { name: 'مشرف', color: '#ff6b00' },
                admin: { name: 'مدير', color: '#28a745' },
                super: { name: 'مدير عام', color: '#dc3545' }
            };
            
            const roleInfo = roleNames[admin.role];
            
            html += `
                <div class="admin-card">
                    <div class="admin-avatar" style="background: ${roleInfo.color}">
                        <i class="fas fa-${admin.role === 'super' ? 'star' : 'crown'}"></i>
                    </div>
                    <div class="admin-details">
                        <div class="admin-name">${admin.displayName || admin.email.split('@')[0]}</div>
                        <div class="admin-email">${admin.email}</div>
                        <div class="admin-role" style="color: ${roleInfo.color}">${roleInfo.name}</div>
                        <div class="admin-balance">${admin.balance || 0} نقطة</div>
                    </div>
                    <div class="admin-actions">
                        ${admin.role !== 'super' ? `
                        <button class="btn btn-sm" onclick="manageUserBalance('${admin.id}', '${admin.email}', ${admin.balance || 0})">
                            <i class="fas fa-coins"></i>
                        </button>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل المديرين:", error);
    }
}

async function loadSystemLogs() {
    try {
        const logs = await getModerationLogs(20);
        const container = document.getElementById('system-logs');
        
        if (!logs.length) {
            container.innerHTML = '<p class="empty-state">لا توجد سجلات</p>';
            return;
        }
        
        let html = '<div class="logs-list">';
        
        logs.forEach(log => {
            const actionIcons = {
                ban: 'fa-ban',
                unban: 'fa-unlock',
                create_account: 'fa-user-plus',
                delete_account: 'fa-trash'
            };
            
            const actionColors = {
                ban: '#dc3545',
                unban: '#28a745',
                create_account: '#17a2b8',
                delete_account: '#6c757d'
            };
            
            html += `
                <div class="log-item">
                    <div class="log-icon" style="color: ${actionColors[log.action] || '#6c757d'}">
                        <i class="fas ${actionIcons[log.action] || 'fa-history'}"></i>
                    </div>
                    <div class="log-content">
                        <div class="log-action">${log.action === 'ban' ? 'حظر' : 
                                               log.action === 'unban' ? 'فك حظر' : 
                                               log.action === 'create_account' ? 'إنشاء حساب' : 
                                               log.action === 'delete_account' ? 'حذف حساب' : 'عملية'}</div>
                        <div class="log-details">
                            ${log.targetEmail ? `المستخدم: ${log.targetEmail}` : ''}
                            ${log.reason ? ` | السبب: ${log.reason}` : ''}
                        </div>
                        <div class="log-date">
                            ${new Date(log.timestamp?.toDate()).toLocaleString('ar-EG')}
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل السجلات:", error);
    }
}

async function loadFinancialStats() {
    try {
        const stats = await getSiteStats();
        const container = document.getElementById('financial-stats');
        
        const statsItems = [
            { label: 'إجمالي الإيداعات', value: stats.totalDeposits || 0, icon: 'fa-arrow-down', color: '#28a745' },
            { label: 'إجمالي السحوبات', value: stats.totalWithdrawals || 0, icon: 'fa-arrow-up', color: '#dc3545' },
            { label: 'الربح الصافي', value: stats.netProfit || 0, icon: 'fa-chart-line', color: '#17a2b8' },
            { label: 'عدد المعاملات', value: stats.totalTransactions || 0, icon: 'fa-exchange-alt', color: '#6c757d' }
        ];
        
        let html = '<div class="stats-grid">';
        
        statsItems.forEach(item => {
            html += `
                <div class="stat-item">
                    <div class="stat-icon" style="color: ${item.color}">
                        <i class="fas ${item.icon}"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${item.value} نقطة</div>
                        <div class="stat-label">${item.label}</div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل الإحصائيات المالية:", error);
    }
}

async function loadUserActivityStats() {
    try {
        const stats = await getSiteStats();
        const container = document.getElementById('user-activity-stats');
        
        const statsItems = [
            { label: 'المستخدمين النشطين', value: stats.activeUsers || 0, icon: 'fa-user-check', color: '#28a745' },
            { label: 'إجمالي المستخدمين', value: stats.totalUsers || 0, icon: 'fa-users', color: '#17a2b8' },
            { label: 'نسبة النشاط', value: stats.totalUsers ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0, icon: 'fa-percentage', color: '#ffc107' },
            { label: 'آخر دخول', value: 'قبل قليل', icon: 'fa-clock', color: '#6c757d' }
        ];
        
        let html = '<div class="stats-grid">';
        
        statsItems.forEach(item => {
            html += `
                <div class="stat-item">
                    <div class="stat-icon" style="color: ${item.color}">
                        <i class="fas ${item.icon}"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${item.label.includes('نسبة') ? item.value + '%' : item.value}</div>
                        <div class="stat-label">${item.label}</div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل إحصائيات النشاط:", error);
    }
}

async function loadGameStats() {
    try {
        const stats = await getSiteStats();
        const container = document.getElementById('game-stats');
        
        const statsItems = [
            { label: 'إجمالي المباريات', value: stats.totalGames || 0, icon: 'fa-gamepad', color: '#9b4dff' },
            { label: 'المباريات اليوم', value: Math.round((stats.totalGames || 0) / 30), icon: 'fa-calendar-day', color: '#17a2b8' },
            { label: 'متوسط المباريات', value: Math.round((stats.totalGames || 0) / (stats.totalUsers || 1)), icon: 'fa-chart-bar', color: '#28a745' },
            { label: 'أعلى رصيد', value: 'جاري التحميل...', icon: 'fa-trophy', color: '#ffc107' }
        ];
        
        let html = '<div class="stats-grid">';
        
        statsItems.forEach(item => {
            html += `
                <div class="stat-item">
                    <div class="stat-icon" style="color: ${item.color}">
                        <i class="fas ${item.icon}"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${item.value}</div>
                        <div class="stat-label">${item.label}</div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
        
    } catch (error) {
        console.error("❌ خطأ في تحميل إحصائيات اللعب:", error);
    }
}