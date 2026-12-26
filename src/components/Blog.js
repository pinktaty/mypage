import {useContext} from "react";
import {Link} from "react-router-dom";
import {LanguageContext} from "../utils/LanguageContext";
import {getAllPosts} from "../utils/posts";

function Blog() {
    const {languageData} = useContext(LanguageContext);
    const postNames = languageData.blog.posts;
    const language= languageData.definition;
    const posts = getAllPosts(language, postNames);

    return (
        <div className="container mx-auto mt-20 px-8">
            <div className="space-y-8">
                {posts.map(post => (
                    <article key={post.slug} className="border-b border-gray-700 pb-6">
                        <Link to={`/Blog/${post.slug}`} className="group">
                            <h2 className="text-xl md:text-2xl text-white font-mono font-bold mb-2 group-hover:text-gray-700">
                                {post.title}
                            </h2>
                            <p className="text-gray-400 text-sm mb-2 group-hover:text-gray-700">{post.date}</p>
                            <p className="text-gray-300 group-hover:text-white">{post.excerpt}</p>
                        </Link>
                    </article>
                ))}
            </div>
        </div>
    );
}

export default Blog;