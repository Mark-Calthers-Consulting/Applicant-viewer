import { useEffect, useId, useRef } from 'react'
import modalStyles from './Modal.module.css'
import { getApplicantField, getBackgroundCheckField, getBackgroundCheckTone } from '../util/applicantFields'

const Field = ({ label, value, wide = false, wideOnMobile = false, children }) => {
    const displayValue = typeof value === 'string' ? value.trim() : value
    return (
        <div className={`${modalStyles.field}${wide ? ` ${modalStyles.wide}` : ''}${wideOnMobile ? ` ${modalStyles.mobileWide}` : ''}`}>
            <dt>{label}</dt>
            <dd className={displayValue || children ? undefined : modalStyles.missing}>
                {children || displayValue || 'Not provided'}
            </dd>
        </div>
    )
}

const Section = ({ title, children }) => (
    <section className={modalStyles.section}>
        <h3 className={modalStyles.sectionTitle}>{title}</h3>
        <dl className={modalStyles.fields}>{children}</dl>
    </section>
)

const getDocumentUrl = value => {
    if (!value?.trim()) return null
    try {
        const url = new URL(value.trim())
        return ['https:', 'http:'].includes(url.protocol) ? url.href : null
    } catch {
        return null
    }
}

const Modal = ({ isOpen, onClose, modalData }) => {
    const titleId = useId()
    const dialogRef = useRef(null)
    const closeRef = useRef(null)

    useEffect(() => {
        if (!isOpen) return undefined

        const previousFocus = document.activeElement
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        closeRef.current?.focus()

        const handleKeyDown = event => {
            if (event.key === 'Escape') {
                event.preventDefault()
                onClose()
                return
            }
            if (event.key !== 'Tab') return

            const focusable = Array.from(dialogRef.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') || [])
            if (!focusable.length) {
                event.preventDefault()
                return
            }
            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
                event.preventDefault()
                first.focus()
            }
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = previousOverflow
            if (previousFocus?.isConnected) previousFocus.focus()
        }
    }, [isOpen, onClose])

    if (!isOpen || !modalData) return null

    const field = (...headers) => getApplicantField(modalData, ...headers)
    const backgroundCheck = getBackgroundCheckField(modalData)
    const backgroundCheckTone = getBackgroundCheckTone(backgroundCheck)
    const name = [modalData.Surname, modalData['Other Names']].filter(Boolean).join(' ').trim() || 'Unnamed candidate'
    const position = modalData['Position Applying for']?.trim()
    const appliedDate = modalData.Timestamp ? new Date(modalData.Timestamp) : null
    const formattedDate = appliedDate && !Number.isNaN(appliedDate.getTime())
        ? appliedDate.toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
        : null
    const documentValue = modalData['Submit your cover letter and CV/Resume']?.trim()
    const documentUrl = getDocumentUrl(documentValue)

    return (
        <>
            <div className={modalStyles.backdrop} onClick={onClose} aria-hidden="true" />
            <div className={modalStyles.modal} ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId}>
                <header className={modalStyles.modalHeader}>
                    <div className={modalStyles.headingContent}>
                        <span className={modalStyles.eyebrow}>Candidate profile</span>
                        <h2 id={titleId}>{name}</h2>
                        {position && <p className={modalStyles.position}>{position}</p>}
                        {formattedDate && <p className={modalStyles.date}>Applied {formattedDate}</p>}
                    </div>
                    <button ref={closeRef} type="button" onClick={onClose} className={modalStyles.closeButton} aria-label="Close profile">
                        <svg viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" aria-hidden="true">
                            <path d="M64 64l128 128M192 64 64 192" />
                        </svg>
                    </button>
                </header>

                <div className={modalStyles.modalBody}>
                    <Section title="Personal information">
                        <Field label="Gender" value={modalData.Gender} />
                        <Field label="Date of birth" value={modalData['Date of Birth']} />
                        <Field label="Age next birthday" value={modalData['Age Next Birthday']} />
                        <Field label="Marital status" value={modalData['Marital Status']} />
                    </Section>

                    <Section title="Contact information">
                        <Field label="Email" value={field('Email Address', 'Email Address_1')} wideOnMobile />
                        <Field label="Phone" value={modalData['Phone number']} />
                        <Field label="Residential address" value={modalData['Residential Address']} wide />
                        {modalData['WhatsApp Number (if different)']?.trim() && <Field label="WhatsApp" value={modalData['WhatsApp Number (if different)']} />}
                    </Section>

                    <Section title="Employment">
                        <Field label="Currently employed" value={field('Are you currently Employed?')} />
                        <Field label="Role applied for" value={field('Role Applying for')} />
                        <Field label="Previous company" value={modalData['If yes above, state name of company']} />
                        <Field label="Current position" value={field("If yes above, what's your current job title?", "If yes above, what's your current position?")} />
                        <Field label="Current salary" value={field("If yes above, what's your current gross salary?", "If yes above, what's your current salary?")} />
                        <Field label="Notice period" value={modalData['Job Cessation Notice Period Needed']} />
                        <Field label="Minimum salary expectation" value={modalData['Minimum Salary Expectation If Considered']} />
                        <Field label="Open to a lower salary" value={modalData['Should we contact you if the proposed salary is lower than your expected minimum figures?']} />
                    </Section>

                    <Section title="Education and certifications">
                        <Field label="Highest qualification" value={modalData['Highest Educational Qualification']} />
                        <Field label="Qualification details" value={field('Give details of the quaification.', 'Give details of the qualification.', 'Give details of the qualification')} wide />
                        <Field label="NYSC status" value={modalData['NYSC Certification Status']} />
                        <Field label="NYSC completion" value={field('Month & Year of NYSC Completion', 'Year Completed NYSC')} />
                        <Field label="Post NYSC experience" value={modalData['How many years post NYSC experience do you have?']} />
                        {modalData['If you have any other certifications or qualifications, please specify']?.trim() && <Field label="Other certifications" value={modalData['If you have any other certifications or qualifications, please specify']} wide />}
                    </Section>

                    <Section title="Application">
                        <Field label="Social media followed" value={modalData['Which of our social media handles are you following?']} />
                        <Field label={backgroundCheck.label}>
                            <span className={`${modalStyles.answerBadge} ${modalStyles[backgroundCheckTone]}`}>
                                <svg viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d={backgroundCheckTone === 'positive' ? 'm48 136 48 48 112-112' : backgroundCheckTone === 'negative' ? 'm64 64 128 128M192 64 64 192' : 'M56 128h144'} />
                                </svg>
                                {String(backgroundCheck.value ?? '').trim() || 'Not provided'}
                            </span>
                        </Field>
                        <Field label="Interest in position" value={modalData['Briefly describe, in 100 words or fewer, why you are interested in this position. ']} wide />
                        <Field label="CV and cover letter" value={documentUrl ? null : documentValue} wide>
                            {documentUrl && <a className={modalStyles.documentLink} href={documentUrl} target="_blank" rel="noopener noreferrer">View document <span aria-hidden="true">↗</span></a>}
                        </Field>
                    </Section>
                </div>
            </div>
        </>
    )
}

export default Modal
