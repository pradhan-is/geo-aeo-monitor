import styles from './news.module.css'
import ArticleCard from '../../ArticleCard'
import CONFIG from '../../Constants'

const News = ({ text }) => {
    return (
<section id="technology-trends" className="technology-trends">

  <div className="container" data-aos="fade-up">

    <header className={styles["news-header"]}>
      <h1>{CONFIG.STATIC_CONTENT["en"].TREMDS}    </h1>
    </header>

    <div className="row gx-0">
        <div className="col-lg-6 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200">
            <ArticleCard type="highlight" />
        </div>
        <div className="col-lg-6 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200">
            <ArticleCard />
            <ArticleCard />
            <ArticleCard />
            <ArticleCard />
        </div>
    </div>
  </div>
</section>
    )
}
export default News