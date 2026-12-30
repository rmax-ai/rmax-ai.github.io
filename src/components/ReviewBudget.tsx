import { useState } from 'react';

/** An optional MDX island. The initial result is readable without JavaScript. */
export default function ReviewBudget({ minutes = 30, perReview = 5 }) {
  const [budget, setBudget] = useState(minutes);
  return (
    <fieldset>
      <legend>Review capacity</legend>
      <label>
        Minutes available
        <input type="range" min="0" max={Math.max(120, minutes)}
          value={budget} onChange={event => setBudget(event.target.valueAsNumber)} />
      </label>
      <output>{budget} minutes allow {Math.floor(budget / perReview)} reviews at {perReview} minutes each.</output>
    </fieldset>
  );
}
