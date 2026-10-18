/* CampusSprint scheduling engine. No network or external dependencies. */
(function(root) {
  function dayAfter(date, n) {
    const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function plan(tasks, settings) {
    const days = Array.from({length:14}, (_, i) => {
      const date = dayAfter(settings.start, i);
      const weekend = [0,6].includes(new Date(date + 'T12:00:00Z').getUTCDay());
      return {date, capacity:Math.round(Number(weekend ? settings.weekend : settings.weekday)*60), used:0, blocks:[]};
    });
    const results = [];
    const active = tasks.filter(t => !t.done).slice().sort((a,b) => a.due.localeCompare(b.due) || Number(b.priority)-Number(a.priority) || a.id.localeCompare(b.id));
    for (const task of active) {
      let remaining = Math.round(Number(task.hours)*60);
      const required = remaining;
      for (const day of days) {
        if (day.date > task.due || !remaining) continue;
        while (remaining > 0) {
          const gap = day.blocks.length ? 5 : 0;
          const offset = day.used + gap;
          const start = Number(settings.time.slice(0,2))*60 + Number(settings.time.slice(3)) + offset;
          const available = Math.min(day.capacity - day.used - gap,1440-start);
          if (available < Math.min(30,remaining)) break;
          const minutes = Math.min(60,remaining,Math.floor(available / 30)*30 || available);
          day.blocks.push({id:task.id,title:task.title,course:task.course,minutes,start,date:day.date});
          day.used = offset + minutes; remaining -= minutes;
        }
      }
      results.push({...task,required,scheduled:required-remaining,remaining});
    }
    return {days,results};
  }
  function escapeICS(s) { return String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,'); }
  function stamp(date, minutes) {
    // Calendar entries use Hong Kong time (UTC+8), independent of browser timezone.
    return new Date(Date.parse(date+'T00:00:00+08:00')+minutes*60000).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z/,'Z');
  }
  function calendar(schedule) {
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CampusSprint//Study Plan//EN','CALSCALE:GREGORIAN'];
    const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z/,'Z');
    for(const day of schedule.days) for(const b of day.blocks) lines.push('BEGIN:VEVENT',`UID:${b.id}-${b.date}-${b.start}@campussprint.local`,`DTSTAMP:${now}`,`DTSTART:${stamp(b.date,b.start)}`,`DTEND:${stamp(b.date,b.start+b.minutes)}`,`SUMMARY:${escapeICS(b.title)}`,`DESCRIPTION:${escapeICS(b.course+' • CampusSprint study block')}`,'END:VEVENT');
    lines.push('END:VCALENDAR'); return lines.join('\r\n')+'\r\n';
  }
  const api={plan,dayAfter,calendar};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.CampusPlanner=api;
})(typeof globalThis!=='undefined'?globalThis:this);
