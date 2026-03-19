import Link from 'next/link'
import styles from './article-card.module.css'

const ArticleCard = ({ service }) => {    // type can be 'highlight' or blank
    return (
    <>
        <div className={`${styles["content"]} m-lg-2 m-top-md-1 m-top-sm-1`}>
            <div className={styles["text-container"]}>
                <h3>{service.category}</h3>
                <h2>{service.service}</h2>
                <p>{service.desciption}<br/></p>
                {service.items ? <ul>
                    {service.items.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                    </ul>
                : <></>}
                {service.url && (
                  <h3>
                    <a href={service.url} target="_blank" rel="noopener noreferrer">
                      → Download / Learn More
                    </a>
                  </h3>
                )}
            </div>
        </div>
    </>
    )
}
export default ArticleCard