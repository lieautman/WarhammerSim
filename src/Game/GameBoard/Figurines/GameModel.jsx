import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { selectModel, selectUnit } from "../../GameState/ArmySlice";
import { Tooltip } from "@mui/material";

const imageSearches = new Map();

const searchModelImage = (name) => {
  if (!imageSearches.has(name)) {
    const params = new URLSearchParams({
      q: name,
      license: "cc0,pdm,by,by-sa",
      page_size: "1"
    });
    const request = fetch(
      `https://api.openverse.org/v1/images/?${params.toString()}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Image search failed (HTTP ${response.status}).`);
        }
        return response.json();
      })
      .then((result) => {
        const image = result.results && result.results[0];
        if (!image || !(image.thumbnail || image.url)) {
          throw new Error("Image search returned no matching images.");
        }
        return {
          url: image.thumbnail || image.url,
          attribution: {
            creator: image.creator,
            license: image.license,
            licenseUrl: image.license_url,
            sourceUrl: image.foreign_landing_url
          }
        };
      });

    imageSearches.set(name, request);
    request.catch(() => imageSearches.delete(name));
  }

  return imageSearches.get(name);
};

function GameModel({
  modelId,
  unitId,
  armyId,
  zoom,
  movement,
  baseWidth,
  baseHeight,
  X,
  Y,
  isSelected,
  name,
  setIsMovingModels,
  startModelMove,
  unitAnchor,
  setHoveredModel,
  color,
  selectedColor
}) {
  const dispatch = useDispatch();
  const [imageUrl, setImageUrl] = useState("");
  const [imageAttribution, setImageAttribution] = useState(null);
  const [imageSearchError, setImageSearchError] = useState("");
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setImageUrl("");
    setImageAttribution(null);
    setImageSearchError("");
    setIsLoadingImage(true);

    searchModelImage(name)
      .then(({ url, attribution }) => {
        if (cancelled) return;
        setImageUrl(url);
        setImageAttribution(attribution);
      })
      .catch((error) => {
        if (cancelled) return;
        setImageSearchError(
          error instanceof Error ? error.message : "Image search failed."
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingImage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [name]);

  return (
    <Tooltip
      title={
        <>
          {name + ` M: ` + movement + "'"}
          {isLoadingImage && <div>Searching Openverse...</div>}
          {imageSearchError && <div>{imageSearchError}</div>}
          {imageAttribution && (
            <div>
              {imageAttribution.creator && `Image by ${imageAttribution.creator}. `}
              <a
                href={imageAttribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "inherit" }}
              >
                Source
              </a>
            </div>
          )}
        </>
      }
      arrow
    >
      <div
        style={{
          backgroundImage: imageUrl ? `url(${JSON.stringify(imageUrl)})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          width: `${baseWidth * 10 * zoom}px`,
          height: `${baseHeight * 10 * zoom}px`,
          borderRadius: "100%",
          backgroundColor: `${isSelected ? selectedColor : color}`,
          position: "absolute",
          left: `${X * zoom}px`,
          top: `${Y * zoom}px`,
          zIndex: 1
        }}
        onMouseDown={(event) => {
          event.stopPropagation();
        }}
        onClick={(event) => {
          event.stopPropagation();
          if (event.ctrlKey && event.shiftKey) {
            dispatch(selectUnit({ armyId, unitId }));
            startModelMove(event, unitAnchor);
          } else if (event.ctrlKey) {
            if (!isSelected) {
              dispatch(selectModel({ armyId, unitId, modelId }));
            }
            startModelMove(event, {
              X,
              Y,
              baseWidth,
              baseHeight,
              movement
            });
          } else if (!isSelected) {
            dispatch(selectModel({ armyId, unitId, modelId }));
            startModelMove(event, {
              X,
              Y,
              baseWidth,
              baseHeight,
              movement
            });
          } else {
            setIsMovingModels(false);
            dispatch(selectModel({ armyId, unitId, modelId }));
          }
        }}
        onMouseEnter={() => setHoveredModel({ armyId, unitId, modelId })}
        onMouseLeave={() => setHoveredModel(null)}
      />
    </Tooltip>
  );
}

export default GameModel;
