import { ENQUIRY_BUSINESSES } from '@/lib/enquiry/options'

/** Download form shown above the enquiries list. A plain GET form: the route checks who is asking. */
export const EnquiryExport = () => (
  <form
    action="/exports/enquiries"
    method="get"
    style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end', margin: '0 0 16px' }}
  >
    <label style={{ display: 'grid', gap: 4 }}>
      Business
      <select name="business">
        <option value="">All</option>
        {ENQUIRY_BUSINESSES.map((b) => (
          <option key={b.value} value={b.value}>
            {b.label}
          </option>
        ))}
      </select>
    </label>
    <label style={{ display: 'grid', gap: 4 }}>
      Status
      <select name="status">
        <option value="">All</option>
        <option value="new">New</option>
        <option value="in-progress">In progress</option>
        <option value="replied">Replied</option>
        <option value="closed">Closed</option>
        <option value="spam">Spam</option>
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
