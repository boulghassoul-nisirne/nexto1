// Nexto Queue Management System

class QueueManager {
    constructor() {
        this.tickets = JSON.parse(localStorage.getItem('nexto_tickets')) || [];
        this.currentTicket = JSON.parse(localStorage.getItem('nexto_current')) || null;
        this.completedTickets = JSON.parse(localStorage.getItem('nexto_completed')) || [];
        this.ticketCounter = parseInt(localStorage.getItem('nexto_counter')) || 1;
        this.serviceLetters = {
            'Carte d\'identité / Passeport': 'A',
            'Permis de conduire': 'B',
            'Certificat de résidence': 'C',
            'Impôts / Taxes': 'D'
        };
    }

    save() {
        localStorage.setItem('nexto_tickets', JSON.stringify(this.tickets));
        localStorage.setItem('nexto_current', JSON.stringify(this.currentTicket));
        localStorage.setItem('nexto_completed', JSON.stringify(this.completedTickets));
        localStorage.setItem('nexto_counter', this.ticketCounter.toString());
    }

    generateTicket(service) {
        const ticket = {
            id: this.serviceLetters[service] + this.ticketCounter.toString().padStart(3, '0'),
            service: service,
            status: 'waiting',
            timestamp: new Date().toISOString(),
            number: this.ticketCounter
        };
        this.tickets.push(ticket);
        this.ticketCounter++;
        this.save();
        return ticket;
    }

    getNextTicket() {
        if (this.tickets.length === 0) return null;
        const next = this.tickets.shift();
        next.status = 'current';
        this.currentTicket = next;
        this.save();
        return next;
    }

    completeCurrentTicket() {
        if (this.currentTicket) {
            this.currentTicket.status = 'completed';
            this.completedTickets.push(this.currentTicket);
            this.currentTicket = null;
            this.save();
        }
    }

    cancelCurrentTicket() {
        if (this.currentTicket) {
            this.currentTicket.status = 'cancelled';
            this.completedTickets.push(this.currentTicket);
            this.currentTicket = null;
            this.save();
        }
    }

    reset() {
        this.tickets = [];
        this.currentTicket = null;
        this.completedTickets = [];
        this.ticketCounter = 1;
        this.save();
    }

    getWaitingTickets() {
        return this.tickets.filter(ticket => ticket.status === 'waiting');
    }

    getEstimatedWaitTime() {
        // Simple estimation: 5 minutes per ticket
        return this.tickets.length * 5;
    }
}

const queueManager = new QueueManager();

// Take ticket page functionality
if (document.querySelector('.take-ticket')) {
    let selectedService = null;

    document.querySelectorAll('.service-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.service-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedService = btn.dataset.service;
            document.getElementById('take-ticket-btn').disabled = false;
        });
    });

    document.getElementById('take-ticket-btn').addEventListener('click', () => {
        if (selectedService) {
            const ticket = queueManager.generateTicket(selectedService);
            localStorage.setItem('current_user_ticket', JSON.stringify(ticket));
            window.location.href = 'ticket.html';
        }
    });
}

// Ticket generated page
if (document.querySelector('.ticket-generated')) {
    const ticket = JSON.parse(localStorage.getItem('current_user_ticket'));
    if (ticket) {
        document.getElementById('ticket-number').textContent = ticket.id;
        document.getElementById('service-name').textContent = ticket.service;
        document.getElementById('issue-time').textContent = new Date(ticket.timestamp).toLocaleTimeString('fr-FR');
    }
}

// Display screen
if (document.querySelector('.display-body')) {
    function updateDisplay() {
        const current = queueManager.currentTicket;
        if (current) {
            document.getElementById('current-number').textContent = current.id;
            document.getElementById('current-counter').textContent = '1'; // Assuming single counter
        } else {
            document.getElementById('current-number').textContent = '--';
        }

        const recent = queueManager.completedTickets.slice(-3).reverse();
        const list = document.getElementById('recent-list');
        list.innerHTML = '';
        recent.forEach(ticket => {
            const li = document.createElement('li');
            li.textContent = ticket.id;
            list.appendChild(li);
        });
        while (list.children.length < 3) {
            const li = document.createElement('li');
            li.textContent = '--';
            list.appendChild(li);
        }
    }

    updateDisplay();
    setInterval(updateDisplay, 5000); // Update every 5 seconds
}

// Waiting list page
if (document.querySelector('.waiting-list')) {
    function updateWaitingList() {
        const tbody = document.getElementById('queue-body');
        tbody.innerHTML = '';

        const waiting = queueManager.getWaitingTickets();
        const current = queueManager.currentTicket;

        if (current) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${current.id}</td>
                <td>${current.service}</td>
                <td>En cours</td>
            `;
            tbody.appendChild(tr);
        }

        waiting.forEach(ticket => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${ticket.id}</td>
                <td>${ticket.service}</td>
                <td>En attente</td>
            `;
            tbody.appendChild(tr);
        });

        const estimatedTime = queueManager.getEstimatedWaitTime();
        document.getElementById('estimated-time').textContent = `${estimatedTime} min`;
    }

    updateWaitingList();

    document.getElementById('refresh-btn').addEventListener('click', updateWaitingList);
}

// Admin panel
if (document.querySelector('.admin-panel')) {
    function updateAdminPanel() {
        const current = queueManager.currentTicket;
        if (current) {
            document.getElementById('current-ticket-number').textContent = current.id;
            document.getElementById('current-service').textContent = current.service;
        } else {
            document.getElementById('current-ticket-number').textContent = '--';
            document.getElementById('current-service').textContent = '--';
        }

        const pendingList = document.getElementById('pending-list');
        pendingList.innerHTML = '';
        queueManager.getWaitingTickets().forEach(ticket => {
            const li = document.createElement('li');
            li.textContent = `${ticket.id} - ${ticket.service}`;
            pendingList.appendChild(li);
        });

        const completedList = document.getElementById('completed-list');
        completedList.innerHTML = '';
        queueManager.completedTickets.slice(-10).reverse().forEach(ticket => {
            const li = document.createElement('li');
            li.textContent = `${ticket.id} - ${ticket.service} (${ticket.status})`;
            completedList.appendChild(li);
        });
    }

    updateAdminPanel();

    document.getElementById('call-next-btn').addEventListener('click', () => {
        queueManager.getNextTicket();
        updateAdminPanel();
    });

    document.getElementById('cancel-ticket-btn').addEventListener('click', () => {
        queueManager.cancelCurrentTicket();
        updateAdminPanel();
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
        if (confirm('Êtes-vous sûr de vouloir réinitialiser la file d\'attente ?')) {
            queueManager.reset();
            updateAdminPanel();
        }
    });
}