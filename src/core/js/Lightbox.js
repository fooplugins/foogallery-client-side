(function($, _, _is, _obj){

    _.Lightbox = _.Panel.extend({
        construct: function (template, options) {
            var self = this;
            self._super(template, options);
            self._opener = null;
            if (self.opt.enabled && (self.tmpl instanceof _.Template) && !(self.tmpl.destroying || self.tmpl.destroyed)) {
                self.on("closed", self.onClosed, self);
                self.tmpl.on({
                    "after-state": self.onAfterState,
                    "anchor-click-item": self.onAnchorClickItem,
                    "destroyed": self.onDestroyedTemplate
                }, self);
            }
        },
        onAnchorClickItem: function(e, item){
            if (!item.noLightbox){
                e.preventDefault();
                try {
                    // Keep the original trigger across slide changes. A deep link has no opener.
                    var opener = !this.isAttached && item.$anchor && item.$anchor.get(0);
                    this.open(item);
                    if (opener && this.isAttached) this._opener = opener;
                } catch( err ) {
                    console.error( err );
                }
            }
        },
        onClosed: function(){
            var opener = this._opener;
            this._opener = null;
            // The dialog has detached and released its scroll lock. Respect any new focus.
            if (opener && opener.isConnected && document.activeElement === document.body){
                opener.focus({ preventScroll: true });
            }
        },
        onDestroyedTemplate: function(){
            this._opener = null;
            this.destroy();
        },
        onAfterState: function(e, state){
            if (state.item instanceof _.Item && !state.item.noLightbox){
                try {
                    this.open(state.item);
                } catch( err ) {
                    console.error( err );
                }
            }
        }
    });

    _.template.configure("core", {
        lightbox: {
            enabled: false
        }
    }, {});

    _.Template.override("construct", function(options, element){
        this._super(options, element);
        var data = this.$el.data("foogalleryLightbox"),
            enabled = this.opt.lightbox.enabled || _is.hash(data) || (this.$el.length > 0 && this.el.hasAttribute("data-foogallery-lightbox"));

        this.opt.lightbox = _obj.extend({}, this.opt.panel, this.opt.lightbox, { enabled: enabled }, _.safeOptions( data ), this.opt.mobileLightbox);
        this.lightbox = enabled ? new _.Lightbox(this, this.opt.lightbox) : null;
    });

})(
    FooGallery.$,
    FooGallery,
    FooGallery.utils.is,
    FooGallery.utils.obj
);
