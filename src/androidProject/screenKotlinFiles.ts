import { ProjectFile } from './configFiles';

export const androidScreenKotlinFiles: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/components/StatusBadges.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.deskflow.helpdesk.model.TicketStatus
import com.deskflow.helpdesk.ui.theme.*

@Composable
fun StatusBadge(status: TicketStatus, modifier: Modifier = Modifier) {
    val (bg, fg) = when (status) {
        TicketStatus.OPEN -> StatusOpenBg to StatusOpenText
        TicketStatus.IN_PROGRESS -> StatusProgressBg to StatusProgressText
        TicketStatus.PENDING -> StatusPendingBg to StatusPendingText
        TicketStatus.RESOLVED -> StatusResolvedBg to StatusResolvedText
        TicketStatus.CLOSED -> StatusClosedBg to StatusClosedText
    }

    Box(
        modifier = modifier
            .background(bg, RoundedCornerShape(6.dp))
            .padding(horizontal = 8.dp, vertical = 4.dp)
    ) {
        Text(
            text = status.label,
            color = fg,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/navigation/AppNavHost.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.navigation

import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.core.os.LocaleListCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.deskflow.helpdesk.model.UserRole
import com.deskflow.helpdesk.ui.screens.*
import com.deskflow.helpdesk.ui.viewmodel.HelpdeskViewModel

fun toggleAppLocale() {
    val current = AppCompatDelegate.getApplicationLocales().toLanguageTags()
    val next = if (current.startsWith("ar")) "en" else "ar"
    AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(next))
}

@Composable
fun AppNavHost(vm: HelpdeskViewModel = viewModel()) {
    val navController = rememberNavController()
    val state by vm.state.collectAsState()
    val profile = state.profile

    if (profile == null) {
        AuthScreen(
            loading = state.loading,
            error = state.error,
            onSignIn = vm::signIn,
            onRegister = vm::register,
            onToggleLanguage = ::toggleAppLocale
        )
        return
    }

    val isEngineer = UserRole.from(profile.role) == UserRole.ENGINEER
    val startRoute = if (isEngineer) "engineer_dashboard" else "customer_dashboard"

    NavHost(navController = navController, startDestination = startRoute) {
        composable("customer_dashboard") {
            CustomerDashboardScreen(
                profile = profile,
                tickets = state.tickets,
                unreadCount = state.notifications.count { !it.read },
                onCreateClick = { navController.navigate("create_ticket") },
                onTicketClick = { id -> navController.navigate("ticket_detail/\$id") },
                onNotificationsClick = { navController.navigate("notifications") },
                onToggleLanguage = ::toggleAppLocale,
                onSignOut = vm::signOut
            )
        }
        composable("engineer_dashboard") {
            EngineerDashboardScreen(
                profile = profile,
                tickets = state.tickets,
                onTicketClick = { id -> navController.navigate("ticket_detail/\$id") },
                onToggleLanguage = ::toggleAppLocale,
                onSignOut = vm::signOut
            )
        }
        composable("create_ticket") {
            CreateTicketScreen(
                loading = state.loading,
                error = state.error,
                onBack = { navController.popBackStack() },
                onSubmit = { title, desc, cat, pri, uris ->
                    vm.createTicket(title, desc, cat, pri, uris) {
                        navController.popBackStack()
                    }
                }
            )
        }
        composable("ticket_detail/{ticketId}") { entry ->
            val ticketId = entry.arguments?.getString("ticketId") ?: return@composable
            val ticket = state.tickets.firstOrNull { it.id == ticketId } ?: return@composable
            TicketDetailScreen(
                ticket = ticket,
                isEngineer = isEngineer,
                isAdmin = state.isAdmin,
                feedback = state.selectedFeedback,
                history = state.selectedHistory,
                onStartObserving = { vm.observeTicketDetails(ticketId) },
                onBack = { navController.popBackStack() },
                onSaveUpdate = { status, notes -> vm.updateTicket(ticket, status, notes) },
                onSendFeedback = { msg, internal -> vm.sendFeedback(ticket, msg, internal) }
            )
        }
        composable("notifications") {
            NotificationsScreen(
                notifications = state.notifications,
                onBack = { navController.popBackStack() },
                onOpenNotification = { notif ->
                    vm.markRead(notif.id)
                    navController.navigate("ticket_detail/\${notif.ticketId}")
                }
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/screens/AuthScreen.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.deskflow.helpdesk.R

@Composable
fun AuthScreen(
    loading: Boolean,
    error: String?,
    onSignIn: (String, String) -> Unit,
    onRegister: (String, String, String) -> Unit,
    onToggleLanguage: () -> Unit
) {
    var isRegisterMode by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }

    Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End
            ) {
                TextButton(onClick = onToggleLanguage) {
                    Text(stringResource(R.string.switch_language))
                }
            }

            Text(
                text = stringResource(R.string.app_name),
                style = MaterialTheme.typography.headlineSmall
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = if (isRegisterMode) stringResource(R.string.register) else stringResource(R.string.sign_in),
                style = MaterialTheme.typography.bodyMedium
            )

            Spacer(Modifier.height(24.dp))

            if (isRegisterMode) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text(stringResource(R.string.full_name)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(12.dp))
            }

            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text(stringResource(R.string.email)) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(12.dp))

            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text(stringResource(R.string.password)) },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                modifier = Modifier.fillMaxWidth()
            )

            if (error != null) {
                Spacer(Modifier.height(12.dp))
                Text(error, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodyMedium)
            }

            Spacer(Modifier.height(20.dp))

            Button(
                onClick = {
                    if (isRegisterMode) onRegister(name, email, password)
                    else onSignIn(email, password)
                },
                enabled = !loading && email.isNotBlank() && password.length >= 6,
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                if (loading) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = MaterialTheme.colorScheme.onPrimary)
                } else {
                    Text(if (isRegisterMode) stringResource(R.string.register) else stringResource(R.string.sign_in))
                }
            }

            Spacer(Modifier.height(12.dp))

            TextButton(onClick = { isRegisterMode = !isRegisterMode }) {
                Text(if (isRegisterMode) "Already have an account? Sign in" else "New customer? Create account")
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/screens/CustomerDashboardScreen.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.ExitToApp
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.deskflow.helpdesk.R
import com.deskflow.helpdesk.model.SupportTicket
import com.deskflow.helpdesk.model.TicketStatus
import com.deskflow.helpdesk.model.UserProfile
import com.deskflow.helpdesk.ui.components.StatusBadge

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CustomerDashboardScreen(
    profile: UserProfile,
    tickets: List<SupportTicket>,
    unreadCount: Int,
    onCreateClick: () -> Unit,
    onTicketClick: (String) -> Unit,
    onNotificationsClick: () -> Unit,
    onToggleLanguage: () -> Unit,
    onSignOut: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.my_tickets)) },
                actions = {
                    TextButton(onClick = onToggleLanguage) {
                        Text(stringResource(R.string.switch_language))
                    }
                    IconButton(onClick = onNotificationsClick) {
                        BadgedBox(badge = {
                            if (unreadCount > 0) Badge { Text(unreadCount.toString()) }
                        }) {
                            Icon(Icons.Default.Notifications, contentDescription = stringResource(R.string.notifications))
                        }
                    }
                    IconButton(onClick = onSignOut) {
                        Icon(Icons.Default.ExitToApp, contentDescription = stringResource(R.string.sign_out))
                    }
                }
            )
        },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = onCreateClick,
                icon = { Icon(Icons.Default.Add, contentDescription = null) },
                text = { Text(stringResource(R.string.new_ticket)) }
            )
        }
    ) { padding ->
        if (tickets.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentAlignment = Alignment.Center
            ) {
                Text(stringResource(R.string.empty_tickets))
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(tickets, key = { it.id }) { ticket ->
                    ElevatedCard(
                        modifier = Modifier.fillMaxWidth().clickable { onTicketClick(ticket.id) }
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(ticket.ticketNumber, style = MaterialTheme.typography.labelMedium)
                                StatusBadge(TicketStatus.from(ticket.status))
                            }
                            Text(ticket.title, style = MaterialTheme.typography.titleMedium)
                            if (ticket.latestFeedback.isNotBlank()) {
                                Text(ticket.latestFeedback, style = MaterialTheme.typography.bodyMedium, maxLines = 2)
                            }
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/screens/CreateTicketScreen.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.deskflow.helpdesk.R
import com.deskflow.helpdesk.model.TicketCategory
import com.deskflow.helpdesk.model.TicketPriority

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateTicketScreen(
    loading: Boolean,
    error: String?,
    onBack: () -> Unit,
    onSubmit: (String, String, TicketCategory, TicketPriority, List<Uri>) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var category by remember { mutableStateOf(TicketCategory.HARDWARE) }
    var priority by remember { mutableStateOf(TicketPriority.MEDIUM) }
    var photoUris by remember { mutableStateOf<List<Uri>>(emptyList()) }

    val picker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickMultipleVisualMedia(maxItems = 5)
    ) { uris ->
        photoUris = uris.take(5)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.new_ticket)) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = null)
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            OutlinedTextField(
                value = title,
                onValueChange = { title = it },
                label = { Text(stringResource(R.string.ticket_title)) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = description,
                onValueChange = { description = it },
                label = { Text(stringResource(R.string.ticket_description)) },
                minLines = 4,
                modifier = Modifier.fillMaxWidth()
            )

            Text(stringResource(R.string.category), style = MaterialTheme.typography.titleMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TicketCategory.entries.take(3).forEach { cat ->
                    FilterChip(
                        selected = category == cat,
                        onClick = { category = cat },
                        label = { Text(cat.label) }
                    )
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TicketCategory.entries.drop(3).forEach { cat ->
                    FilterChip(
                        selected = category == cat,
                        onClick = { category = cat },
                        label = { Text(cat.label) }
                    )
                }
            }

            Text(stringResource(R.string.priority), style = MaterialTheme.typography.titleMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TicketPriority.entries.forEach { pri ->
                    FilterChip(
                        selected = priority == pri,
                        onClick = { priority = pri },
                        label = { Text(pri.label) }
                    )
                }
            }

            OutlinedButton(
                onClick = {
                    picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.PhotoLibrary, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(
                    if (photoUris.isEmpty()) stringResource(R.string.attach_photos)
                    else "\${photoUris.size} photo(s) selected"
                )
            }

            if (error != null) {
                Text(error, color = MaterialTheme.colorScheme.error)
            }

            Button(
                onClick = { onSubmit(title, description, category, priority, photoUris) },
                enabled = !loading && title.trim().length >= 3 && description.trim().length >= 5,
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                if (loading) CircularProgressIndicator(modifier = Modifier.size(18.dp))
                else Text(stringResource(R.string.submit_ticket))
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/screens/EngineerDashboardScreen.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ExitToApp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.deskflow.helpdesk.R
import com.deskflow.helpdesk.model.SupportTicket
import com.deskflow.helpdesk.model.TicketStatus
import com.deskflow.helpdesk.model.UserProfile
import com.deskflow.helpdesk.ui.components.StatusBadge

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EngineerDashboardScreen(
    profile: UserProfile,
    tickets: List<SupportTicket>,
    onTicketClick: (String) -> Unit,
    onToggleLanguage: () -> Unit,
    onSignOut: () -> Unit
) {
    var selectedStatus by remember { mutableStateOf<TicketStatus?>(null) }
    val filtered = if (selectedStatus == null) tickets
    else tickets.filter { it.status == selectedStatus?.wireValue }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.all_tickets)) },
                actions = {
                    TextButton(onClick = onToggleLanguage) {
                        Text(stringResource(R.string.switch_language))
                    }
                    IconButton(onClick = onSignOut) {
                        Icon(Icons.Default.ExitToApp, contentDescription = stringResource(R.string.sign_out))
                    }
                }
            )
        }
    ) { padding ->
        Column(modifier = Modifier.fillMaxSize().padding(padding)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = selectedStatus == null,
                    onClick = { selectedStatus = null },
                    label = { Text("All (\${tickets.size})") }
                )
                TicketStatus.entries.forEach { st ->
                    val count = tickets.count { it.status == st.wireValue }
                    FilterChip(
                        selected = selectedStatus == st,
                        onClick = { selectedStatus = st },
                        label = { Text("\${st.label} (\$count)") }
                    )
                }
            }

            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(filtered, key = { it.id }) { ticket ->
                    ElevatedCard(
                        modifier = Modifier.fillMaxWidth().clickable { onTicketClick(ticket.id) }
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    "\${ticket.ticketNumber} · \${ticket.priority.uppercase()}",
                                    style = MaterialTheme.typography.labelMedium
                                )
                                StatusBadge(TicketStatus.from(ticket.status))
                            }
                            Text(ticket.title, style = MaterialTheme.typography.titleMedium)
                            Text(ticket.customerName, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/screens/TicketDetailScreen.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.deskflow.helpdesk.R
import com.deskflow.helpdesk.model.SupportTicket
import com.deskflow.helpdesk.model.TicketFeedback
import com.deskflow.helpdesk.model.TicketHistory
import com.deskflow.helpdesk.model.TicketStatus
import com.deskflow.helpdesk.ui.components.StatusBadge

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TicketDetailScreen(
    ticket: SupportTicket,
    isEngineer: Boolean,
    isAdmin: Boolean,
    feedback: List<TicketFeedback>,
    history: List<TicketHistory>,
    onStartObserving: () -> Unit,
    onBack: () -> Unit,
    onSaveUpdate: (TicketStatus, String) -> Unit,
    onSendFeedback: (String, Boolean) -> Unit
) {
    LaunchedEffect(ticket.id) { onStartObserving() }

    var selectedStatus by remember(ticket.status) { mutableStateOf(TicketStatus.from(ticket.status)) }
    var resolutionNotes by remember(ticket.resolutionNotes) { mutableStateOf(ticket.resolutionNotes) }
    var feedbackInput by remember { mutableStateOf("") }
    var isInternal by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(ticket.ticketNumber) },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = null) }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            StatusBadge(TicketStatus.from(ticket.status))
            Text(ticket.title, style = MaterialTheme.typography.headlineSmall)
            Text(ticket.description, style = MaterialTheme.typography.bodyMedium)

            ticket.attachmentUrls.forEach { url ->
                AsyncImage(
                    model = url,
                    contentDescription = "Ticket attachment",
                    modifier = Modifier.fillMaxWidth().height(180.dp)
                )
            }

            if (isEngineer && (isAdmin || ticket.status != "closed")) {
                HorizontalDivider()
                Text(stringResource(R.string.status), style = MaterialTheme.typography.titleMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    TicketStatus.entries.forEach { st ->
                        FilterChip(
                            selected = selectedStatus == st,
                            onClick = { selectedStatus = st },
                            label = { Text(st.label) }
                        )
                    }
                }
                OutlinedTextField(
                    value = resolutionNotes,
                    onValueChange = { resolutionNotes = it },
                    label = { Text(stringResource(R.string.resolution_notes)) },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
                Button(
                    onClick = { onSaveUpdate(selectedStatus, resolutionNotes) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(stringResource(R.string.save_updates))
                }
            }

            HorizontalDivider()
            Text(stringResource(R.string.technical_feedback), style = MaterialTheme.typography.titleMedium)
            feedback.forEach { item ->
                ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            "\${item.authorName} · \${if (item.isInternal) "Internal" else item.authorRole}",
                            style = MaterialTheme.typography.labelMedium
                        )
                        Text(item.message, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }

            OutlinedTextField(
                value = feedbackInput,
                onValueChange = { feedbackInput = it },
                label = { Text(stringResource(R.string.technical_feedback)) },
                modifier = Modifier.fillMaxWidth()
            )
            if (isEngineer) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = isInternal, onCheckedChange = { isInternal = it })
                    Text(stringResource(R.string.internal_note))
                }
            }
            Button(
                onClick = {
                    onSendFeedback(feedbackInput, isInternal)
                    feedbackInput = ""
                    isInternal = false
                },
                enabled = feedbackInput.isNotBlank()
            ) {
                Text(stringResource(R.string.send))
            }

            HorizontalDivider()
            Text(stringResource(R.string.ticket_history), style = MaterialTheme.typography.titleMedium)
            history.forEach { h ->
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(h.summary, style = MaterialTheme.typography.bodyMedium)
                    Text("\${h.actorName} (\${h.actorRole})", style = MaterialTheme.typography.labelMedium)
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/deskflow/helpdesk/ui/screens/NotificationsScreen.kt',
    language: 'kotlin',
    group: 'Compose UI',
    content: `package com.deskflow.helpdesk.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.deskflow.helpdesk.R
import com.deskflow.helpdesk.model.UserNotification

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationsScreen(
    notifications: List<UserNotification>,
    onBack: () -> Unit,
    onOpenNotification: (UserNotification) -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.notifications)) },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = null) }
                }
            )
        }
    ) { padding ->
        if (notifications.isEmpty()) {
            Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
                Text(stringResource(R.string.empty_notifications))
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(notifications, key = { it.id }) { notif ->
                    ElevatedCard(
                        modifier = Modifier.fillMaxWidth().clickable { onOpenNotification(notif) }
                    ) {
                        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(notif.title, style = MaterialTheme.typography.titleMedium)
                            Text(notif.body, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        }
    }
}
`,
  },
];
