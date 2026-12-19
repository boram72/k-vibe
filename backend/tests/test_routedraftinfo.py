from unittest.mock import MagicMock, patch

from data_repositories import locationinfo, routedraftinfo


@patch("data_repositories.locationinfo.get_supabase_client")
@patch("data_repositories.routedraftinfo.get_supabase_client")
def test_save_route_draft_stores_image_url_in_location(mock_route_client, mock_loc_client):
    """루트 저장 시 스팟의 imageUrl이 location.image_url로 upsert돼야 한다
    (예전엔 RouteStopRequest/upsert 모두에서 빠져 로그인 후 대표 사진이 비었다)."""
    mock_loc = MagicMock()
    mock_loc_client.return_value = mock_loc
    mock_route_client.return_value = MagicMock()

    routedraftinfo.save_route_draft(
        "user1", [{"id": "p1", "name": "장소", "imageUrl": "https://img.test/1.jpg"}]
    )

    payload = mock_loc.table.return_value.upsert.call_args.args[0]
    assert payload["image_url"] == "https://img.test/1.jpg"


@patch("data_repositories.locationinfo.get_supabase_client")
@patch("data_repositories.routedraftinfo.get_supabase_client")
def test_save_route_draft_without_image_url_does_not_overwrite(mock_route_client, mock_loc_client):
    """imageUrl이 없는 스팟은 payload에서 image_url을 빼서 기존 사진을 덮어쓰지 않는다."""
    mock_loc = MagicMock()
    mock_loc_client.return_value = mock_loc
    mock_route_client.return_value = MagicMock()

    routedraftinfo.save_route_draft("user1", [{"id": "p1", "name": "장소"}])

    payload = mock_loc.table.return_value.upsert.call_args.args[0]
    assert "image_url" not in payload


def test_to_stop_returns_image_url_from_location():
    stop = routedraftinfo._to_stop(
        {"stop_id": "p1", "place_id": "p1", "location": {"image_url": "https://img.test/1.jpg"}}
    )
    assert stop["imageUrl"] == "https://img.test/1.jpg"
