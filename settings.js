/* Device-local preferences and calendar exports. No email, credentials or
 * student learning information is included in calendar files. */
'use strict';
(() => {
    const $ = id => document.getElementById(id); const O = QuestOverview;
    function load() { const p=O.preferences(); $('practiceEnabled').checked=p.practiceEnabled; $('weeklyEnabled').checked=p.weeklyEnabled; $('practiceTime').value=p.practiceTime; $('weeklyTime').value=p.weeklyTime; }
    function save() {
        if (!$('practiceTime').value || !$('weeklyTime').value) { $('preferencesStatus').textContent='Choose valid times.'; return; }
        try { O.savePreferences({practiceEnabled:$('practiceEnabled').checked,weeklyEnabled:$('weeklyEnabled').checked,practiceTime:$('practiceTime').value,weeklyTime:$('weeklyTime').value}); $('preferencesStatus').textContent='Preferences saved on this device.'; }
        catch { $('preferencesStatus').textContent='Browser storage is unavailable. Preferences were not saved.'; }
    }
    ['practiceEnabled','weeklyEnabled','practiceTime','weeklyTime'].forEach(id=>$(id).addEventListener('change',save)); load();
    // Calendar timestamps are floating local times, so a calendar app can apply its own time zone.
    function calendarFile(weekly) {
        const pref=O.preferences(); const time=weekly?pref.weeklyTime:pref.practiceTime; const now=new Date();
        const start=weekly?O.monday(now):new Date(now); const [hour,minute]=time.split(':').map(Number); start.setHours(hour,minute,0,0);
        if (start<=now) start.setDate(start.getDate()+(weekly?7:1));
        const stamp=startDate=>O.dayKey(startDate).replaceAll('-','')+'T'+String(startDate.getHours()).padStart(2,'0')+String(startDate.getMinutes()).padStart(2,'0')+'00';
        const end=new Date(start.getTime()+10*60000); const title=weekly?'English Quest - review weekly learning report':'English Quest - optional practice';
        const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//English Quest//Reminders//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${weekly?'weekly':'daily'}-english-quest-${Date.now()}@english-quest.local`,`DTSTAMP:${now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z')}`,`DTSTART:${stamp(start)}`,`DTEND:${stamp(end)}`,`RRULE:FREQ=${weekly?'WEEKLY;BYDAY=MO':'DAILY'}`,`SUMMARY:${title}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',`DESCRIPTION:${title}`,'END:VALARM','END:VEVENT','END:VCALENDAR',''];
        const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'})); const a=document.createElement('a'); a.href=url; a.download=weekly?'English-Quest-weekly-reminder.ics':'English-Quest-practice-reminder.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
        $('preferencesStatus').textContent='Import the downloaded event into your calendar. To change or stop it later, edit or remove that calendar event.';
    }
    $('practiceCalendar').addEventListener('click',()=>calendarFile(false)); $('weeklyCalendar').addEventListener('click',()=>calendarFile(true));
    $('clear').addEventListener('click',()=>{
        if (QuestSync.get()) { $('deleteStatus').textContent='Disconnect cloud sync first. Cloud records are not deleted.'; return; }
        if (!confirm('Delete ALL local English Quest learning reports? Export a backup first.')) return;
        $('deleteStatus').textContent=QuestTracker.clearAll()?'Local learning records deleted.':'Could not delete reports.';
    });
})();
