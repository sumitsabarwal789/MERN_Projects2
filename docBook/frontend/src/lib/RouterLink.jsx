import { Link } from "react-router";

const EXTERNAL = /^(https?:|mailto:|tel:|#)/;

// Lets every Astryx link (Button href, TopNavItem, Link…) navigate with React Router.
// External, tel: and mailto: links stay plain anchors.
export default function RouterLink({ href, ...rest }) {
  if (href == null || EXTERNAL.test(href) || rest.target === "_blank") {
    return <a href={href} {...rest} />;
  }
  return <Link to={href} {...rest} />;
}
