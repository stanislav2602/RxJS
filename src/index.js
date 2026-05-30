import { interval } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { ajax } from 'rxjs/ajax';
import './styles.css';

let messages = [];
let lastTs = 0;

function formatDate(ts) {
    const d = new Date(ts * 1000);
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const year = d.getFullYear();
    return h + ':' + m + ' ' + month + '.' + day + '.' + year;
}

function render() {
    const tbody = document.querySelector('#messagesBody');
    if (messages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="2">No messages</td</tr>';
        return;
    }
    
    let html = '';
    for (let i = messages.length - 1; i >= 0; i--) {
        const msg = messages[i];
        let subject = msg.subject;
        if (subject.length > 15) {
            subject = subject.slice(0, 15) + '...';
        }
        const date = formatDate(msg.received);
        html += '<tr>';
        html += '<td>' + msg.from + '</td>';
        html += '<td>' + subject + '    ' + date + '</td>';
        html += '</tr>';
    }
    tbody.innerHTML = html;
}

ajax('/messages/unread?timestamp=0').subscribe({
    next: function(res) {
        if (res.response && res.response.messages) {
            messages = res.response.messages;
            if (messages.length > 0) {
                let maxTs = 0;
                for (let i = 0; i < messages.length; i++) {
                    if (messages[i].received > maxTs) {
                        maxTs = messages[i].received;
                    }
                }
                lastTs = maxTs;
            }
            render();
        }
    }
});

interval(5000).pipe(
    switchMap(function() {
        return ajax('/messages/unread?timestamp=' + lastTs).pipe(
            catchError(function() {
                return [];
            })
        );
    })
).subscribe(function(res) {
    if (res && res.response && res.response.messages && res.response.messages.length > 0) {
        const newMsgs = res.response.messages;

        for (let i = 0; i < newMsgs.length; i++) {
            let exists = false;
            for (let j = 0; j < messages.length; j++) {
                if (messages[j].id === newMsgs[i].id) {
                    exists = true;
                    break;
                }
            }
            if (!exists) {
                messages.unshift(newMsgs[i]);
            }
        }

        let maxTs = 0;
        for (let i = 0; i < messages.length; i++) {
            if (messages[i].received > maxTs) {
                maxTs = messages[i].received;
            }
        }
        lastTs = maxTs;
        
        render();
    }
});