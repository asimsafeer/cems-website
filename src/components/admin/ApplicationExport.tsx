/** Download form shown above the applications list. A plain GET form: the route checks who is asking. */
export const ApplicationExport = () => (
  <form
    action="/exports/applications"
    method="get"
    style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end', margin: '0 0 16px' }}
  >
    <label style={{ display: 'grid', gap: 4 }}>
      Status
      <select name="status">
        <option value="">All</option>
        <option value="new">New</option>
        <option value="shortlisted">Shortlisted</option>
        <option value="interview">Interview</option>
        <option value="rejected">Rejected</option>
        <option value="hired">Hired</option>
      </select>
    </label>
    <label style={{ display: 'grid', gap: 4 }}>
      From
      <input name="from" type="date" />
    </label>
    <label style={{ display: 'grid', gap: 4 }}>
      To
      <input name="to" type="date" />
    </label>
    <button className="btn btn--style-primary btn--size-medium" type="submit">
      Download CSV
    </button>
  </form>
)
