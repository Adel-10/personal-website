import ProjectSection from '../../components/ProjectSection.jsx';

// Percentage of the no-war forecast missing in each period, from the project README.
const gaps = [['March', 54], ['April–May', 36], ['June–July', 18]];

export default function ImportsProject() {
  return (
    <ProjectSection id="project-bahrain-imports">
      <h2 id="project-title">Bahrain’s imports during the 2026 Gulf war</h2>
      <div className="tagline">Forecasting the shortfall and tracing how goods still reached the island</div>
      <div className="links">
        <a href="https://github.com/Adel-10/bahrain-imports-2026" target="_blank" rel="noopener noreferrer">
          github.com/Adel-10/bahrain-imports-2026 →
        </a>
      </div>

      <div className="bigstats import-stats">
        <div className="bigstat">
          <span className="num">1.76M</span>
          <span className="lbl">import records, Jan 2021 to Jul 2026</span>
        </div>
        <div className="bigstat">
          <span className="num">−32%</span>
          <span className="lbl">everyday imports vs forecast, Mar–Jul 2026</span>
        </div>
        <div className="bigstat">
          <span className="num">BD 624m</span>
          <span className="lbl">estimated shortfall over those five months</span>
        </div>
      </div>

      <p>
        When the Strait of Hormuz closed, I wanted to estimate how much Bahrain would
        have imported without the war. I used five years of pre-war data to forecast
        2026 and compared it with actual imports. I separated everyday goods from gold
        and bulk raw materials because their trading patterns differ so much.
      </p>

      <figure className="import-gaps">
        <figcaption>Everyday imports below the no-war forecast · 2026</figcaption>
        {gaps.map(([period, gap]) => (
          <div className="import-gap" key={period}>
            <span>{period}</span>
            <span className="gap-track" aria-hidden="true"><span style={{ width: `${gap}%` }} /></span>
            <strong>{gap}%</strong>
          </div>
        ))}
      </figure>
      <p>
        By June and July, the gap had narrowed by two thirds. The recovery was uneven.
        Vehicles and machinery together accounted for <strong>64% of the missing import value</strong>.
      </p>

      <h3>How much of the gap could be forecast error?</h3>
      <p>
        I grouped the data into roughly 660 series by product category and origin region.
        I compared two simple baselines, scikit-learn’s gradient-boosted trees and a ridge
        regression I implemented in NumPy. I chose the model on 2024 data and held back
        2025 for a final check. Ridge had the smallest monthly national error at 5.5%,
        compared with 6.2% for a forecast based on the previous year’s monthly average.
      </p>
      <p>
        Past forecast errors put the estimated March to July shortfall in a range
        of <strong>BD 539–710 million</strong>.
        The boosted trees estimated a 33% gap, close to the 32% from ridge.
      </p>

      <h3>Tracing the routes</h3>
      <p>
        The King Fahd Causeway had no published freight totals, so I worked backwards from
        the maximum weight that containers and aircraft could have carried. At least 54%
        of the weight that arrived had to come via the causeway or general cargo ships.
        The data couldn’t separate those two routes.
      </p>
      <p>
        I also tested whether buying from more countries helped. Products sourced from
        one or two countries saw similar declines to those with many suppliers. What
        mattered more was how much came from beyond the Middle East.
      </p>
      <p className="project-source">
        Data from the <a href="https://www.data.gov.bh/" target="_blank" rel="noopener noreferrer">Bahrain Open Data Portal</a>.
        The forecasts and analysis are my own.
      </p>
    </ProjectSection>
  );
}
