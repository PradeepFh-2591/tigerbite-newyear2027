/* Tiger Bite: common header, shared by every page.
   Edit the HTML between the backticks below. It is written into the page where
   <script src="includes/header.js"></script> sits, and it works on a server and when opening the files directly. */
document.currentScript.insertAdjacentHTML("beforebegin", `
<header class="site-header">
    <div class="container site-header__inner">
        <a class="site-header__logo" href="index.html" aria-label="Tiger Bite home"><img src="assets/images/logos/logo-white.png" alt="Tiger Bite" width="190" height="60"></a>
        <nav aria-label="Main">
            <ul class="site-nav">
                <li><a href="index.html">Home</a></li>
                <li><a href="our-food.html">Our Food</a></li>
                <li><a href="contact-us.html">Contact Us</a></li>
                <li><a href="franchise.html">Franchise</a></li>
                <li><a href="https://tigerbiteonline.co.uk/locate-us" target="_blank" rel="noopener">Our Stores</a></li>
                <li><a href="allergy.html">Allergy</a></li>
            </ul>
        </nav>
        <ul class="social">
            <li><a href="https://www.facebook.com/people/Tigerbite/100075967969566/" target="_blank" rel="noopener" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a></li>
            <li><a href="https://www.instagram.com/tigerbite.co.uk/" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a></li>
            <li><a href="https://apps.apple.com/us/app/tiger-bite-st6-5an/id1546940895" target="_blank" rel="noopener" aria-label="IOS"><i class="fa-brands fa-apple"></i></a></li>
            <li><a href="https://play.google.com/store/apps/details?id=uk.co.tigerbitestokeontrent" target="_blank" rel="noopener" aria-label="Android"><i class="fa-brands fa-android"></i></a></li>
        </ul>
        <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menuPanel"><span></span><span></span><span></span></button>
    </div>
</header>
<div class="menu-panel" id="menuPanel" aria-hidden="true">
    <ul>
        <li><a href="index.html">Home</a></li>
        <li><a href="our-food.html">Our Food</a></li>
        <li><a href="contact-us.html">Contact Us</a></li>
        <li><a href="franchise.html">Franchise</a></li>
        <li><a href="https://tigerbiteonline.co.uk/locate-us" target="_blank" rel="noopener">Our Stores</a></li>
        <li><a href="allergy.html">Allergy</a></li>
    </ul>
    <ul class="social">
        <li><a href="https://www.facebook.com/people/Tigerbite/100075967969566/" target="_blank" rel="noopener" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a></li>
        <li><a href="https://www.instagram.com/tigerbite.co.uk/" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a></li>
        <li><a href="https://apps.apple.com/us/app/tiger-bite-st6-5an/id1546940895" target="_blank" rel="noopener" aria-label="IOS"><i class="fa-brands fa-apple"></i></a></li>
        <li><a href="https://play.google.com/store/apps/details?id=uk.co.tigerbitestokeontrent" target="_blank" rel="noopener" aria-label="Android"><i class="fa-brands fa-android"></i></a></li>
    </ul>
</div>
`);
