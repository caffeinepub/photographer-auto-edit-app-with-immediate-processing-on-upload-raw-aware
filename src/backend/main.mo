import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import List "mo:core/List";
import Principal "mo:core/Principal";

import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Order "mo:core/Order";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type ImageRecord = {
    id : Text;
    original : Storage.ExternalBlob;
    processed : ?Storage.ExternalBlob;
    isRaw : Bool;
    processingComplete : Bool;
    processingError : ?Text;
  };

  module ImageRecord {
    public func compare(a : ImageRecord, b : ImageRecord) : Order.Order {
      a.id.compare(b.id);
    };
  };

  let userImages = Map.empty<Principal, List.List<ImageRecord>>();

  public shared ({ caller }) func uploadImage(id : Text, original : Storage.ExternalBlob, isRaw : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload images");
    };

    let imageRecord : ImageRecord = {
      id;
      original;
      processed = null;
      isRaw;
      processingComplete = false;
      processingError = null;
    };

    let existingImages = switch (userImages.get(caller)) {
      case (null) { List.empty<ImageRecord>() };
      case (?list) { list };
    };

    existingImages.add(imageRecord);
    userImages.add(caller, existingImages);
  };

  public query ({ caller }) func getUserImages() : async [ImageRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };

    switch (userImages.get(caller)) {
      case (null) { [] };
      case (?images) { images.toArray().sort() };
    };
  };

  public query ({ caller }) func getSpecificImage(imageId : Text) : async ImageRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view images");
    };

    switch (userImages.get(caller)) {
      case (null) { Runtime.trap("No images found for caller") };
      case (?images) {
        for (image in images.values()) {
          if (image.id == imageId) {
            return image;
          };
        };
        Runtime.trap("Image not found with id: " # imageId);
      };
    };
  };

  public shared ({ caller }) func setProcessingStatus(imageId : Text, processed : ?Storage.ExternalBlob, complete : Bool, error : ?Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update processing status");
    };

    var updated = false;
    for ((user, images) in userImages.entries()) {
      let updatedImages = images.map<ImageRecord, ImageRecord>(
        func(image) {
          if (image.id == imageId) {
            updated := true;
            {
              id = image.id;
              original = image.original;
              processed;
              isRaw = image.isRaw;
              processingComplete = complete;
              processingError = error;
            };
          } else {
            image;
          };
        }
      );
      userImages.add(user, updatedImages);
    };
    updated;
  };
};
