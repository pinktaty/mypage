import { useContext, useState } from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter/dist/esm/index';
import { duotoneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { LanguageContext } from "../utils/LanguageContext";
import { getPostBySlug } from "../utils/posts";
import NotFound from './NotFound';

function Post() {
    // Obtain slug from URL
    const { slug } = useParams();

    // Estado para el lightbox
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);
    const [images, setImages] = useState([]);

    const { languageData } = useContext(LanguageContext);
    const postNames = languageData.blog.posts;
    const post = getPostBySlug(slug, postNames);

    if (!post) return <NotFound />;

    const openLightbox = (src, alt) => {
        const imgArray = [{
            src: src,
            title: alt || '',
            description: alt || ''
        }];
        setImages(imgArray);
        setLightboxIndex(0);
        setLightboxOpen(true);
    };

    return (
        <div className="container mx-auto mt-8 px-8 max-w-4xl pb-10">
            <article className="text-white">
                <h1 className="text-2xl font-press-start mb-2">{post.title}</h1>
                <p className="text-gray-400 mb-8">
                    {post.date} {post.author && `• ${post.author}`}
                </p>

                <div className="markdown-content">
                    <ReactMarkdown
                        components={{
                            // Code
                            code(props) {
                                const {node, inline, className, children, ...rest} = props;
                                const match = /language-(\w+)/.exec(className || '');
                                return !inline && match ? (
                                    <SyntaxHighlighter
                                        style={duotoneDark}
                                        language={match[1]}
                                        PreTag="div"
                                        {...rest}
                                    >
                                        {String(children).replace(/\n$/, '')}
                                    </SyntaxHighlighter>
                                ) : (
                                    <code className="bg-gray-800 px-1.5 py-0.5 rounded text-sm" {...rest}>
                                        {children}
                                    </code>
                                );
                            },
                            // Paragraphs
                            p(props) {
                                const {children} = props;
                                return <p className="mb-4 leading-7">{children}</p>;
                            },
                            // Headings
                            h1(props) {
                                const {children} = props;
                                return <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>;
                            },
                            h2(props) {
                                const {children} = props;
                                return <h2 className="text-2xl font-bold mt-6 mb-3">{children}</h2>;
                            },
                            h3(props) {
                                const {children} = props;
                                return <h3 className="text-xl font-bold mt-4 mb-2">{children}</h3>;
                            },
                            // Lists
                            ul(props) {
                                const {children} = props;
                                return <ul className="list-disc list-inside mb-4 space-y-2">{children}</ul>;
                            },
                            ol(props) {
                                const {children} = props;
                                return <ol className="list-decimal list-inside mb-4 space-y-2">{children}</ol>;
                            },
                            // Links
                            a(props) {
                                const {children, href} = props;
                                return (<a
                                    href = {href}
                                className = "text-blue-400 hover:text-blue-300 underline"
                                target = "_blank"
                                rel = "noopener noreferrer"
                                    >
                                    {children}
                            </a>
                            )
                                ;
                            },
                            // Bold
                            strong(props) {
                                const {children} = props;
                                return <strong className="font-bold text-white">{children}</strong>;
                            },
                            // Italic
                            em(props) {
                                const {children} = props;
                                return <em className="italic text-gray-300">{children}</em>;
                            },
                            // Blockquotes
                            blockquote(props) {
                                const {children} = props;
                                return (
                                    <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-400 my-4">
                                        {children}
                                    </blockquote>
                                );
                            },
                            // Images
                            img(props) {
                                const {src, alt} = props;
                                return (
                                    <img
                                        src={src}
                                        alt={alt || 'Blog image'}
                                        className="max-w-full h-auto rounded-lg my-6 shadow-lg border border-gray-700 cursor-pointer hover:opacity-90 transition-opacity"
                                        onClick={() => openLightbox(src, alt)}
                                    />
                                );
                            },
                        }}
                    >
                        {post.content}
                    </ReactMarkdown>
                </div>
            </article>

            <Lightbox
                open={lightboxOpen}
                close={() => setLightboxOpen(false)}
                slides={images}
                index={lightboxIndex}
            />
        </div>
    );
}

export default Post;