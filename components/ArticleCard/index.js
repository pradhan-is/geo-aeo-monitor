import styles from './article-card.module.css'

const ArticleCard = ({ type }) => {    // type can be 'highlight' or blank
    return (
    <>
    {type == 'highlight' ?
        <div className={`${styles["content"]} m-lg-2 m-top-md-1 m-top-sm-1`}>
            <div className='image-container'>
                <img src="/img/about.png" className="img-fluid" alt="" />
            </div>
            <div className={styles["text-container"]}>
                <h3>Product & Engineering</h3>
                <h2>Solving Customer Problems with Technology</h2>
                <p>
                11+ Years of expeience in Consulting, Product and Technology<br/>
                15+ Certification from Salesforce <br/>
                </p>
                <div className="text-center text-lg-start">
                <a href="#values" className="btn-read-more d-inline-flex align-items-center justify-content-center align-self-center">
                    <span>Read More</span>
                    <i className="bi bi-arrow-right"></i>
                </a>
                </div>
            </div>
        </div>
        : <div className={`row gx-0 ${styles["content"]} m-lg-2 m-top-md-1 m-top-sm-1`}>
            <div className='col-lg-4 col-md-12 d-flex flex-column justify-content-center image-container'>
                <img src="/img/about.png" className="img-fluid" alt="" />
            </div>
            <div className={ `col-lg-8 col-md-12 d-flex flex-column justify-content-center ${styles["text-container"]}` }>
                <h3>Product & Engineering</h3>
                <h2>Solving Customer Problems with Technology</h2>
                <span className='d-lg-none'>
                <p>
                11+ Years of expeience in Consulting, Product and Technology<br/>
                15+ Certification from Salesforce <br/>
                Marketing Cloud Chamption 2020-2022<br/><br/>
                Driven by Outcome and Customer Experience. 
                </p>
                </span>
                <div className="text-center text-lg-start">
                <a href="#values" className="btn-read-more d-inline-flex align-items-center justify-content-center align-self-center">
                    <span>Read More</span>
                    <i className="bi bi-arrow-right"></i>
                </a>
                </div>
            </div>
        </div>
    }

    </>
    )
}
export default ArticleCard