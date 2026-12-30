import { ProjectFile } from './configFiles';

export const androidCoreKotlinFiles: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/DeskFlowApp.kt',
    language: 'kotlin',
    group: 'Core & Data',
    content: `package com.deskflow.helpdesk

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import com.google.firebase.FirebaseApp

class DeskFlowApp : Application() {
    override fun onCreate() {
        super.onCreate()
        FirebaseApp.initializeApp(this)
        createNotificationChannel()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                TICKET_CHANNEL_ID,
                "Ticket Updates",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Alerts when ticket statuses change or engineers add feedback."
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    companion object {
        const val TICKET_CHANNEL_ID = "deskflow_ticket_updates"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/MainActivity.kt',
    language: 'kotlin',
    group: 'Core & Data',
    content: `package com.deskflow.helpdesk

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.deskflow.helpdesk.ui.navigation.AppNavHost
import com.deskflow.helpdesk.ui.theme.DeskFlowTheme

class MainActivity : AppCompatActivity() {

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { /* handled cleanly */ }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestNotificationPermissionIfNeeded()

        setContent {
            DeskFlowTheme {
                AppNavHost()
            }
        }
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/model/Models.kt',
    language: 'kotlin',
    group: 'Core & Data',
    content: `package com.deskflow.helpdesk.model

import com.google.firebase.Timestamp

enum class UserRole(val wireValue: String) {
    CUSTOMER("customer"),
    ENGINEER("engineer");

    companion object {
        fun from(value: String?): UserRole =
            entries.firstOrNull { it.wireValue == value } ?: CUSTOMER
    }
}

enum class TicketStatus(val wireValue: String, val label: String) {
    OPEN("open", "Open"),
    IN_PROGRESS("in_progress", "In Progress"),
    PENDING("pending", "Pending"),
    RESOLVED("resolved", "Resolved"),
    CLOSED("closed", "Closed");

    companion object {
        fun from(value: String?): TicketStatus =
            entries.firstOrNull { it.wireValue == value } ?: OPEN
    }
}

enum class TicketPriority(val wireValue: String, val label: String) {
    LOW("low", "Low"),
    MEDIUM("medium", "Medium"),
    HIGH("high", "High"),
    URGENT("urgent", "Urgent");

    companion object {
        fun from(value: String?): TicketPriority =
            entries.firstOrNull { it.wireValue == value } ?: MEDIUM
    }
}

enum class TicketCategory(val wireValue: String, val label: String) {
    HARDWARE("hardware", "Hardware"),
    SOFTWARE("software", "Software"),
    NETWORK("network", "Network"),
    ACCESS("access", "Access"),
    EMAIL("email", "Email"),
    OTHER("other", "Other");

    companion object {
        fun from(value: String?): TicketCategory =
            entries.firstOrNull { it.wireValue == value } ?: OTHER
    }
}

data class UserProfile(
    val uid: String = "",
    val displayName: String = "",
    val role: String = "customer",
    val language: String = "en",
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)

data class SupportTicket(
    val id: String = "",
    val ticketNumber: String = "",
    val customerId: String = "",
    val customerName: String = "",
    val assignedEngineerId: String = "",
    val assignedEngineerName: String = "",
    val title: String = "",
    val description: String = "",
    val category: String = "hardware",
    val priority: String = "medium",
    val status: String = "open",
    val attachmentUrls: List<String> = emptyList(),
    val resolutionNotes: String = "",
    val latestFeedback: String = "",
    val feedbackCount: Int = 0,
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)

data class TicketFeedback(
    val id: String = "",
    val ticketId: String = "",
    val authorId: String = "",
    val authorName: String = "",
    val authorRole: String = "customer",
    val message: String = "",
    val isInternal: Boolean = false,
    val createdAt: Timestamp? = null
)

data class TicketHistory(
    val id: String = "",
    val ticketId: String = "",
    val actorId: String = "",
    val actorName: String = "",
    val actorRole: String = "customer",
    val action: String = "created",
    val previousValue: String = "",
    val newValue: String = "",
    val summary: String = "",
    val createdAt: Timestamp? = null
)

data class UserNotification(
    val id: String = "",
    val userId: String = "",
    val ticketId: String = "",
    val ticketNumber: String = "",
    val title: String = "",
    val body: String = "",
    val type: String = "status_change",
    val read: Boolean = false,
    val createdAt: Timestamp? = null
)
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/theme/Color.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.theme

import androidx.compose.ui.graphics.Color

val PrimaryBlue = Color(0xFF1D4ED8)
val PrimaryBlueDark = Color(0xFF1E40AF)
val OnPrimaryWhite = Color(0xFFFFFFFF)
val PrimaryContainerBlue = Color(0xFFDBEAFE)
val OnPrimaryContainerBlue = Color(0xFF1E3A8A)

val SurfaceCanvas = Color(0xFFF8FAFC)
val SurfaceWhite = Color(0xFFFFFFFF)
val SurfaceVariantSlate = Color(0xFFF1F5F9)
val OutlineSlate = Color(0xFFE2E8F0)
val TextPrimary = Color(0xFF0F172A)
val TextSecondary = Color(0xFF475569)

val StatusOpenBg = Color(0xFFEFF6FF)
val StatusOpenText = Color(0xFF1D4ED8)
val StatusProgressBg = Color(0xFFFFFBEB)
val StatusProgressText = Color(0xFFB45309)
val StatusPendingBg = Color(0xFFF5F3FF)
val StatusPendingText = Color(0xFF6D28D9)
val StatusResolvedBg = Color(0xFFECFDF5)
val StatusResolvedText = Color(0xFF047857)
val StatusClosedBg = Color(0xFFF1F5F9)
val StatusClosedText = Color(0xFF475569)
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/theme/Type.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val DeskFlowTypography = Typography(
    headlineSmall = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        color = TextPrimary
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        color = TextPrimary
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 20.sp,
        color = TextPrimary
    ),
    bodyMedium = TextStyle(
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = TextSecondary
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp
    )
)
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/theme/Theme.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val BlueWhiteColorScheme = lightColorScheme(
    primary = PrimaryBlue,
    onPrimary = OnPrimaryWhite,
    primaryContainer = PrimaryContainerBlue,
    onPrimaryContainer = OnPrimaryContainerBlue,
    secondary = PrimaryBlueDark,
    onSecondary = OnPrimaryWhite,
    background = SurfaceCanvas,
    onBackground = TextPrimary,
    surface = SurfaceWhite,
    onSurface = TextPrimary,
    surfaceVariant = SurfaceVariantSlate,
    onSurfaceVariant = TextSecondary,
    outline = OutlineSlate
)

@Composable
fun DeskFlowTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = BlueWhiteColorScheme,
        typography = DeskFlowTypography,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/data/FirebaseRepository.kt',
    language: 'kotlin',
    group: 'Core & Data',
    content: `package com.deskflow.helpdesk.data

import android.net.Uri
import com.deskflow.helpdesk.model.SupportTicket
import com.deskflow.helpdesk.model.TicketCategory
import com.deskflow.helpdesk.model.TicketFeedback
import com.deskflow.helpdesk.model.TicketHistory
import com.deskflow.helpdesk.model.TicketPriority
import com.deskflow.helpdesk.model.TicketStatus
import com.deskflow.helpdesk.model.UserNotification
import com.deskflow.helpdesk.model.UserProfile
import com.deskflow.helpdesk.model.UserRole
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.google.firebase.storage.FirebaseStorage
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.util.UUID

class FirebaseRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance(FIRESTORE_DATABASE_ID),
    private val storage: FirebaseStorage = FirebaseStorage.getInstance()
) {
    val currentUser: FirebaseUser? get() = auth.currentUser

    private fun makeId(prefix: String): String =
        "\${prefix}_\${System.currentTimeMillis()}_\${UUID.randomUUID().toString().take(8)}"

    suspend fun signIn(email: String, password: String): FirebaseUser {
        val result = auth.signInWithEmailAndPassword(email.trim(), password).await()
        return result.user ?: error("Authentication returned no user.")
    }

    suspend fun registerCustomer(name: String, email: String, password: String, language: String = "en"): FirebaseUser {
        val result = auth.createUserWithEmailAndPassword(email.trim(), password).await()
        val user = result.user ?: error("Registration returned no user.")
        user.sendEmailVerification().await()

        val batch = db.batch()
        val profileRef = db.collection("users").document(user.uid)
        val privateRef = profileRef.collection("private").document("info")

        batch.set(
            profileRef,
            hashMapOf(
                "uid" to user.uid,
                "displayName" to name.trim().take(100),
                "role" to UserRole.CUSTOMER.wireValue,
                "language" to language,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )
        batch.set(
            privateRef,
            hashMapOf(
                "uid" to user.uid,
                "email" to email.trim().take(200),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )
        batch.commit().await()
        return user
    }

    fun signOut() = auth.signOut()

    suspend fun resolveUserAccess(user: FirebaseUser): Pair<UserProfile, Boolean> {
        val isAdmin = user.isEmailVerified && user.email.equals(LEAD_ADMIN_EMAIL, ignoreCase = true)
        val isEngineer = if (isAdmin) true else try {
            val engDoc = db.collection("engineers").document(user.uid).get().await()
            engDoc.exists() && engDoc.getBoolean("active") == true
        } catch (_: Exception) {
            false
        }

        val snap = db.collection("users").document(user.uid).get().await()
        val profile = if (snap.exists()) {
            snap.toObject(UserProfile::class.java) ?: UserProfile(uid = user.uid)
        } else {
            UserProfile(
                uid = user.uid,
                displayName = user.displayName ?: user.email?.substringBefore("@") ?: "User",
                role = if (isEngineer) "engineer" else "customer"
            )
        }
        return profile.copy(role = if (isEngineer) "engineer" else "customer") to isAdmin
    }

    fun observeTickets(user: FirebaseUser, role: UserRole, isAdmin: Boolean): Flow<List<SupportTicket>> = callbackFlow {
        val ref = db.collection("tickets")
        val query = when {
            role == UserRole.ENGINEER && isAdmin -> ref.orderBy("updatedAt", Query.Direction.DESCENDING).limit(100)
            role == UserRole.ENGINEER -> ref.whereEqualTo("assignedEngineerId", user.uid)
                .orderBy("updatedAt", Query.Direction.DESCENDING).limit(100)
            else -> ref.whereEqualTo("customerId", user.uid)
                .orderBy("updatedAt", Query.Direction.DESCENDING).limit(100)
        }

        val registration = query.addSnapshotListener { snap, error ->
            if (error != null) {
                trySend(emptyList())
                return@addSnapshotListener
            }
            val list = snap?.documents?.mapNotNull { it.toObject(SupportTicket::class.java) }.orEmpty()
            trySend(list)
        }
        awaitClose { registration.remove() }
    }

    fun observeFeedback(ticketId: String, isEngineer: Boolean): Flow<List<TicketFeedback>> = callbackFlow {
        val base = db.collection("tickets").document(ticketId).collection("feedback")
        val query = if (isEngineer) {
            base.orderBy("createdAt", Query.Direction.ASCENDING).limit(100)
        } else {
            base.whereEqualTo("isInternal", false)
                .orderBy("createdAt", Query.Direction.ASCENDING).limit(100)
        }
        val registration = query.addSnapshotListener { snap, _ ->
            trySend(snap?.documents?.mapNotNull { it.toObject(TicketFeedback::class.java) }.orEmpty())
        }
        awaitClose { registration.remove() }
    }

    fun observeHistory(ticketId: String): Flow<List<TicketHistory>> = callbackFlow {
        val query = db.collection("tickets").document(ticketId).collection("history")
            .orderBy("createdAt", Query.Direction.DESCENDING).limit(100)
        val registration = query.addSnapshotListener { snap, _ ->
            trySend(snap?.documents?.mapNotNull { it.toObject(TicketHistory::class.java) }.orEmpty())
        }
        awaitClose { registration.remove() }
    }

    fun observeNotifications(uid: String): Flow<List<UserNotification>> = callbackFlow {
        val query = db.collection("notifications")
            .whereEqualTo("userId", uid)
            .orderBy("createdAt", Query.Direction.DESCENDING).limit(50)
        val registration = query.addSnapshotListener { snap, _ ->
            trySend(snap?.documents?.mapNotNull { it.toObject(UserNotification::class.java) }.orEmpty())
        }
        awaitClose { registration.remove() }
    }

    suspend fun createTicket(
        user: FirebaseUser,
        customerName: String,
        title: String,
        description: String,
        category: TicketCategory,
        priority: TicketPriority,
        photoUris: List<Uri>
    ): String {
        val ticketId = makeId("tkt")
        val ticketNumber = "HD-\${(1000..9999).random()}"

        // Upload attached photos to Firebase Storage
        val uploadedUrls = mutableListOf<String>()
        photoUris.take(5).forEachIndexed { idx, uri ->
            val fileName = "\${System.currentTimeMillis()}_\${idx}.jpg"
            val storageRef = storage.reference.child("tickets/\$ticketId/\$fileName")
            storageRef.putFile(uri).await()
            val url = storageRef.downloadUrl.await().toString()
            uploadedUrls.add(url)
        }

        val batch = db.batch()
        val ticketRef = db.collection("tickets").document(ticketId)
        val historyId = makeId("hst")
        val historyRef = ticketRef.collection("history").document(historyId)

        batch.set(
            ticketRef,
            hashMapOf(
                "id" to ticketId,
                "ticketNumber" to ticketNumber,
                "customerId" to user.uid,
                "customerName" to customerName.take(100),
                "assignedEngineerId" to "",
                "assignedEngineerName" to "",
                "title" to title.trim().take(140),
                "description" to description.trim().take(4000),
                "category" to category.wireValue,
                "priority" to priority.wireValue,
                "status" to TicketStatus.OPEN.wireValue,
                "attachmentUrls" to uploadedUrls,
                "resolutionNotes" to "",
                "latestFeedback" to "",
                "feedbackCount" to 0,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        batch.set(
            historyRef,
            hashMapOf(
                "id" to historyId,
                "ticketId" to ticketId,
                "actorId" to user.uid,
                "actorName" to customerName.take(100),
                "actorRole" to "customer",
                "action" to "created",
                "previousValue" to "",
                "newValue" to "open",
                "summary" to "Submitted ticket \$ticketNumber (\${priority.label} priority)",
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        batch.commit().await()
        return ticketId
    }

    suspend fun saveEngineerUpdate(
        ticket: SupportTicket,
        actor: FirebaseUser,
        actorName: String,
        newStatus: TicketStatus,
        resolutionNotes: String
    ) {
        val batch = db.batch()
        val ticketRef = db.collection("tickets").document(ticket.id)

        batch.update(
            ticketRef,
            hashMapOf<String, Any>(
                "status" to newStatus.wireValue,
                "resolutionNotes" to resolutionNotes.trim().take(2000),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        if (newStatus.wireValue != ticket.status) {
            val histId = makeId("hst")
            batch.set(
                ticketRef.collection("history").document(histId),
                hashMapOf(
                    "id" to histId,
                    "ticketId" to ticket.id,
                    "actorId" to actor.uid,
                    "actorName" to actorName.take(100),
                    "actorRole" to "engineer",
                    "action" to if (ticket.status == "closed") "reopened" else "status_changed",
                    "previousValue" to ticket.status,
                    "newValue" to newStatus.wireValue,
                    "summary" to "Status changed from \${ticket.status} to \${newStatus.wireValue}",
                    "createdAt" to FieldValue.serverTimestamp()
                )
            )

            val notifId = makeId("ntf")
            batch.set(
                db.collection("notifications").document(notifId),
                hashMapOf(
                    "id" to notifId,
                    "userId" to ticket.customerId,
                    "ticketId" to ticket.id,
                    "ticketNumber" to ticket.ticketNumber,
                    "title" to "\${ticket.ticketNumber} status updated",
                    "body" to "Your ticket is now \${newStatus.label}.",
                    "type" to if (newStatus == TicketStatus.RESOLVED) "resolved" else "status_change",
                    "read" to false,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            )
        }

        batch.commit().await()
    }

    suspend fun postFeedback(
        ticket: SupportTicket,
        author: FirebaseUser,
        authorName: String,
        role: UserRole,
        message: String,
        isInternal: Boolean
    ) {
        val batch = db.batch()
        val ticketRef = db.collection("tickets").document(ticket.id)
        val fbId = makeId("fb")
        val histId = makeId("hst")
        val cleanMessage = message.trim().take(2000)
        val internalFlag = role == UserRole.ENGINEER && isInternal

        batch.set(
            ticketRef.collection("feedback").document(fbId),
            hashMapOf(
                "id" to fbId,
                "ticketId" to ticket.id,
                "authorId" to author.uid,
                "authorName" to authorName.take(100),
                "authorRole" to role.wireValue,
                "message" to cleanMessage,
                "isInternal" to internalFlag,
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        val updates = hashMapOf<String, Any>(
            "feedbackCount" to ticket.feedbackCount + 1,
            "updatedAt" to FieldValue.serverTimestamp()
        )
        if (role == UserRole.ENGINEER && !internalFlag) {
            updates["latestFeedback"] = cleanMessage.take(1000)
        }
        batch.update(ticketRef, updates)

        batch.set(
            ticketRef.collection("history").document(histId),
            hashMapOf(
                "id" to histId,
                "ticketId" to ticket.id,
                "actorId" to author.uid,
                "actorName" to authorName.take(100),
                "actorRole" to role.wireValue,
                "action" to "feedback_added",
                "previousValue" to "",
                "newValue" to if (internalFlag) "Internal note" else "Public reply",
                "summary" to "\$authorName added feedback",
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        if (role == UserRole.ENGINEER && !internalFlag) {
            val notifId = makeId("ntf")
            batch.set(
                db.collection("notifications").document(notifId),
                hashMapOf(
                    "id" to notifId,
                    "userId" to ticket.customerId,
                    "ticketId" to ticket.id,
                    "ticketNumber" to ticket.ticketNumber,
                    "title" to "New feedback on \${ticket.ticketNumber}",
                    "body" to "\$authorName: \$cleanMessage".take(400),
                    "type" to "feedback_added",
                    "read" to false,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            )
        }

        batch.commit().await()
    }

    suspend fun markNotificationRead(notificationId: String) {
        db.collection("notifications").document(notificationId).update("read", true).await()
    }

    companion object {
        const val LEAD_ADMIN_EMAIL = "sajed.alkharraz@gmail.com"
        const val FIRESTORE_DATABASE_ID = "ai-studio-remixdeskflowith-7fb900a7-eee6-4c3a-86ce-d14d7f3700e9"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/data/HelpdeskMessagingService.kt',
    language: 'kotlin',
    group: 'Core & Data',
    content: `package com.deskflow.helpdesk.data

import android.app.NotificationManager
import androidx.core.app.NotificationCompat
import com.deskflow.helpdesk.DeskFlowApp
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class HelpdeskMessagingService : FirebaseMessagingService() {

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val title = message.notification?.title ?: message.data["title"] ?: "Ticket Update"
        val body = message.notification?.body ?: message.data["body"] ?: return

        val notification = NotificationCompat.Builder(this, DeskFlowApp.TICKET_CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .build()

        val manager = getSystemService(NotificationManager::class.java)
        manager.notify(System.currentTimeMillis().toInt(), notification)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/viewmodel/HelpdeskViewModel.kt',
    language: 'kotlin',
    group: 'Core & Data',
    content: `package com.deskflow.helpdesk.ui.viewmodel

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.deskflow.helpdesk.data.FirebaseRepository
import com.deskflow.helpdesk.model.SupportTicket
import com.deskflow.helpdesk.model.TicketCategory
import com.deskflow.helpdesk.model.TicketFeedback
import com.deskflow.helpdesk.model.TicketHistory
import com.deskflow.helpdesk.model.TicketPriority
import com.deskflow.helpdesk.model.TicketStatus
import com.deskflow.helpdesk.model.UserNotification
import com.deskflow.helpdesk.model.UserProfile
import com.deskflow.helpdesk.model.UserRole
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class HelpdeskUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val profile: UserProfile? = null,
    val isAdmin: Boolean = false,
    val tickets: List<SupportTicket> = emptyList(),
    val notifications: List<UserNotification> = emptyList(),
    val selectedFeedback: List<TicketFeedback> = emptyList(),
    val selectedHistory: List<TicketHistory> = emptyList()
)

class HelpdeskViewModel(
    private val repo: FirebaseRepository = FirebaseRepository()
) : ViewModel() {

    private val _state = MutableStateFlow(HelpdeskUiState())
    val state: StateFlow<HelpdeskUiState> = _state.asStateFlow()

    private var ticketsJob: Job? = null
    private var notifJob: Job? = null
    private var detailJob: Job? = null

    init {
        repo.currentUser?.let { user ->
            viewModelScope.launch { bootstrapSession(user) }
        }
    }

    fun signIn(email: String, password: String) {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            try {
                val user = repo.signIn(email, password)
                bootstrapSession(user)
            } catch (e: Exception) {
                _state.value = _state.value.copy(loading = false, error = e.localizedMessage)
            }
        }
    }

    fun register(name: String, email: String, password: String) {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            try {
                val user = repo.registerCustomer(name, email, password)
                bootstrapSession(user)
            } catch (e: Exception) {
                _state.value = _state.value.copy(loading = false, error = e.localizedMessage)
            }
        }
    }

    fun signOut() {
        ticketsJob?.cancel()
        notifJob?.cancel()
        detailJob?.cancel()
        repo.signOut()
        _state.value = HelpdeskUiState()
    }

    private suspend fun bootstrapSession(user: com.google.firebase.auth.FirebaseUser) {
        val (profile, isAdmin) = repo.resolveUserAccess(user)
        val role = UserRole.from(profile.role)
        _state.value = _state.value.copy(loading = false, profile = profile, isAdmin = isAdmin)

        ticketsJob?.cancel()
        ticketsJob = viewModelScope.launch {
            repo.observeTickets(user, role, isAdmin).collect { list ->
                _state.value = _state.value.copy(tickets = list)
            }
        }

        notifJob?.cancel()
        notifJob = viewModelScope.launch {
            repo.observeNotifications(user.uid).collect { list ->
                _state.value = _state.value.copy(notifications = list)
            }
        }
    }

    fun observeTicketDetails(ticketId: String) {
        val isEngineer = UserRole.from(_state.value.profile?.role) == UserRole.ENGINEER
        detailJob?.cancel()
        detailJob = viewModelScope.launch {
            launch {
                repo.observeFeedback(ticketId, isEngineer).collect {
                    _state.value = _state.value.copy(selectedFeedback = it)
                }
            }
            launch {
                repo.observeHistory(ticketId).collect {
                    _state.value = _state.value.copy(selectedHistory = it)
                }
            }
        }
    }

    fun createTicket(
        title: String,
        description: String,
        category: TicketCategory,
        priority: TicketPriority,
        photoUris: List<Uri>,
        onSuccess: (String) -> Unit
    ) {
        val user = repo.currentUser ?: return
        val name = _state.value.profile?.displayName ?: "Customer"
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            try {
                val id = repo.createTicket(user, name, title, description, category, priority, photoUris)
                _state.value = _state.value.copy(loading = false)
                onSuccess(id)
            } catch (e: Exception) {
                _state.value = _state.value.copy(loading = false, error = e.localizedMessage)
            }
        }
    }

    fun updateTicket(ticket: SupportTicket, status: TicketStatus, resolutionNotes: String) {
        val user = repo.currentUser ?: return
        val name = _state.value.profile?.displayName ?: "IT Engineer"
        viewModelScope.launch {
            repo.saveEngineerUpdate(ticket, user, name, status, resolutionNotes)
        }
    }

    fun sendFeedback(ticket: SupportTicket, message: String, isInternal: Boolean) {
        val user = repo.currentUser ?: return
        val profile = _state.value.profile ?: return
        viewModelScope.launch {
            repo.postFeedback(ticket, user, profile.displayName, UserRole.from(profile.role), message, isInternal)
        }
    }

    fun markRead(notificationId: String) {
        viewModelScope.launch { repo.markNotificationRead(notificationId) }
    }
}
`,
  },
];
