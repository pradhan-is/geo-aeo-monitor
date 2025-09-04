import styles from './article-card.module.css'

const CertificationCard = ({ certification }) => {    // type can be 'highlight' or blank
    return (
    <>
        <div className={`${styles["content"]} m-lg-2 m-top-md-1 m-top-sm-1`}>
            <div className={styles["text-container"]}>
                <h4>{certification.provider}</h4>
                <h2>{certification.technology}</h2>
                {certification.items ? <ul>
                    {certification.items.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                    </ul>
                : <></>}
            </div>
        </div>
    </>
    )
}
export default CertificationCard