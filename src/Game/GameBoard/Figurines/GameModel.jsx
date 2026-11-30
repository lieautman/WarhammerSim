import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { selectModel } from "../../GameState/ArmySlice"; //selectUnit
import { Tooltip } from "@mui/material";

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
  setStartMouseOffset,
  color,
  selectedColor
}) {
  const dispatch = useDispatch();
  const [imageUrl, setImageUrl] = useState("");
  const [imageAttribution, setImageAttribution] = useState(null);
  const [imageSearchError, setImageSearchError] = useState("");
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setImageUrl("");
    setImageAttribution(null);
    setImageSearchError("");
    setIsLoadingImage(true);

    async function loadFirstImageResult() {
      try {
        const params = new URLSearchParams({
          q: name,
          license: "cc0,pdm,by,by-sa",
          page_size: "1"
        });
        const response = await fetch(
          `https://api.openverse.org/v1/images/?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Image search failed (HTTP ${response.status}).`);
        }

        const result = await response.json();
        const image = result.results && result.results[0];

        if (!image || !(image.thumbnail || image.url)) {
          throw new Error("Image search returned no matching images.");
        }

        setImageUrl(image.thumbnail || image.url);
        setImageAttribution({
          creator: image.creator,
          license: image.license,
          licenseUrl: image.license_url,
          sourceUrl: image.foreign_landing_url
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        setImageSearchError(
          error instanceof Error ? error.message : "Image search failed."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoadingImage(false);
      }
    }

    void loadFirstImageResult();
    return () => controller.abort();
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
              {imageAttribution.licenseUrl && (
                <>
                  {" · "}
                  <a
                    href={imageAttribution.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "inherit" }}
                  >
                    {imageAttribution.license?.toUpperCase()} license
                  </a>
                </>
              )}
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
        onClick={(event) => {
          if (!isSelected) {
            setStartMouseOffset({ X: event.clientX, Y: event.clientY });
            setIsMovingModels(true);
          } else {
            setIsMovingModels(false);
          }
          //if (event.shiftKey) dispatch(selectUnit({ armyId, unitId }));
          //else
          dispatch(selectModel({ armyId, unitId, modelId }));
        }}
      />
    </Tooltip>
  );
}

export default GameModel;
