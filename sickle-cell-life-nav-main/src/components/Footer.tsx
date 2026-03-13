import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="bg-card border-t py-12">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Heart className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold">SCLT</span>
          </div>
          <p className="text-sm text-muted-foreground">Empowering communities through sickle cell awareness, screening, and support.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Tools</h4>
          <div className="space-y-2">
            <Link to="/screening" className="block text-sm text-muted-foreground hover:text-primary">Screening Tool</Link>
            <Link to="/genotype" className="block text-sm text-muted-foreground hover:text-primary">Genotype Calculator</Link>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Learn</h4>
          <div className="space-y-2">
            <Link to="/resources" className="block text-sm text-muted-foreground hover:text-primary">Resources</Link>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Platform</h4>
          <div className="space-y-2">
            <Link to="/login" className="block text-sm text-muted-foreground hover:text-primary">Log in</Link>
            <Link to="/signup" className="block text-sm text-muted-foreground hover:text-primary">Get Started</Link>
          </div>
        </div>
      </div>
      <div className="border-t mt-8 pt-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Sickle Cell Life Tracker. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
