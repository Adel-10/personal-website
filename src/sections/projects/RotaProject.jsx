import ProjectSection from '../../components/ProjectSection.jsx';

export default function RotaProject() {
  return (
    <ProjectSection id="project-rota">
      <h2 id="project-title">A staff rota for St. Bartholomew’s Hospital</h2>
      <div className="tagline">Undergraduate group project · London · Python and Django</div>

      <div className="bigstats project-features">
        <div className="bigstat">
          <span className="num">Staff</span>
          <span className="lbl">their own shifts and leave requests</span>
        </div>
        <div className="bigstat">
          <span className="num">Leads</span>
          <span className="lbl">their department’s rota</span>
        </div>
        <div className="bigstat">
          <span className="num">Managers</span>
          <span className="lbl">shift allocations across departments</span>
        </div>
      </div>

      <p>
        St. Bartholomew’s Hospital asked our team to build a tool for coordinating staff
        shifts. We met with managers and hospital representatives to understand where
        scheduling got difficult and what each person needed to see. Those meetings
        shaped the calendar and leave approval process in our Django web app.
      </p>

      <h3>One rota, three views</h3>
      <p>
        Staff can check when and where they’re working. Department leads can see who
        else is on duty, while managers can filter the calendar by department and location,
        open a day to find unassigned shifts and assign several people at once.
        Each person receives a notification with the start time and duration of their shift.
      </p>

      <h3>What happens when someone takes leave?</h3>
      <p>
        A shift can have several people on it. If one person takes leave, their colleagues
        still need to see that shift on the rota. We modelled the <strong>shift</strong> and
        each person’s <strong>assignment</strong> separately. A database constraint prevents
        the same person from being assigned to a shift twice.
      </p>
      <p>
        When a manager approves leave, the app removes that person’s assignments for shifts
        starting within the approved dates and sends them a notification for each cancellation.
        Everyone else stays on the rota. If the last assignment goes, the shift appears
        as unassigned in the day view.
      </p>

      <h3>Reporting</h3>
      <p>
        Managers can review scheduled hours, shift counts and leave decisions over a chosen
        date range. Staff have a personal view of the same figures.
      </p>
    </ProjectSection>
  );
}
